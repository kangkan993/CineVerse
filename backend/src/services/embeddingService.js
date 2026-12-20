const { setTimeout: sleep } = require("node:timers/promises");
const geminiConfig = require("../config/gemini");

function requiredText(value) {
    if (typeof value !== "string" || !value.trim()) throw new Error("Expected non-empty text");
    return value.trim();
}

function movieInput(movie) {
    const title = requiredText(movie?.title);
    const text = requiredText(movie.embeddingText);
    const prefix = "Title: " + title + "\n";
    return "title: " + title + " | text: " + (text.startsWith(prefix) ? text.slice(prefix.length) : text);
}

function createEmbeddingService({ env = process.env, request = fetch, wait = sleep } = {}) {
    const { apiKey, model, dimensions } = geminiConfig(env);
    const resource = "models/" + model;
    const base = "https://generativelanguage.googleapis.com/v1beta/" + resource;
    let nextRequest = 0;

    async function post(method, body) {
        // Budget UTF-8 bytes as a conservative proxy for tokens, including retries.
        const items = body.requests || [body];
        const bytes = items.reduce((sum, item) => sum + Buffer.byteLength(item.content.parts[0].text), 0);
        const spacing = Math.max(750 * items.length, Math.ceil(bytes * 60000 / 25000));
        for (let attempt = 0; attempt < 3; attempt++) {
            // Reserve a slot before yielding so concurrent calls share the same pacing.
            const now = Date.now();
            const slot = Math.max(now, nextRequest);
            nextRequest = slot + spacing;
            if (slot > now) await wait(slot - now);
            let response;
            try {
                response = await request(base + ":" + method, {
                    method: "POST",
                    headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
                    signal: AbortSignal.timeout(20000),
                    body: JSON.stringify(body)
                });
            } catch {
                if (attempt === 2) throw new Error("Gemini network error or timeout");
                await wait(1000 * 2 ** attempt);
                continue;
            }
            if (response.ok) return response.json();
            const status = response.status;
            const retry = response.headers.get("retry-after");
            const delay = Number.isFinite(Number(retry)) ? Number(retry) * 1000 : Date.parse(retry) - Date.now();
            if (attempt === 2 || ![408, 429, 500, 502, 503, 504].includes(status) || delay > 60000) {
                throw new Error("Gemini embedding request failed (HTTP " + status + ")");
            }
            await wait(Math.max(delay || 0, 1000 * 2 ** attempt + Math.random() * 250));
        }
    }

    function payload(text) {
        return { model: resource, content: { parts: [{ text }] }, outputDimensionality: dimensions };
    }

    // Both catalog and query vectors pass through this check before storage or search.
    function validate(embedding) {
        const vector = embedding?.values;
        if (!Array.isArray(vector) || vector.length !== dimensions ||
            !vector.every(Number.isFinite) || !vector.some(value => value !== 0)) {
            throw new Error("Invalid Gemini vector, expected " + dimensions + " finite dimensions and nonzero norm");
        }
        return { vector, model, dimensions, generatedAt: new Date() };
    }

    async function embed(text) {
        const result = await post("embedContent", payload(text));
        return validate(result.embedding);
    }

    async function embedMovies(movies) {
        if (!Array.isArray(movies) || !movies.length) throw new Error("Expected movies");
        const requests = movies.map(movie => payload(movieInput(movie)));
        const results = [];
        for (let i = 0; i < requests.length; i += 10) {
            const batch = requests.slice(i, i + 10);
            const { embeddings } = await post("batchEmbedContents", { requests: batch });
            if (!Array.isArray(embeddings) || embeddings.length !== batch.length) {
                throw new Error("Unexpected Gemini batch size");
            }
            results.push(...embeddings.map(validate));
        }
        return results;
    }

    return {
        embedMovies,
        async embedMovie(movie) { return embed(movieInput(movie)); },
        // The prefix tells Gemini this text is a search request. Movie records use movieInput instead.
        async embedQuery(query) { return embed("task: search result | query: " + requiredText(query)); }
    };
}

module.exports = createEmbeddingService;
