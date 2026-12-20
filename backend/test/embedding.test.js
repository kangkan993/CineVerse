const test = require("node:test");
const assert = require("node:assert/strict");
const createService = require("../src/services/embeddingService");

const env = { GEMINI_API_KEY: "test-only" };
const movie = { title: "Example", embeddingText: "Title: Example\nPlot: Space travel" };
const vector = { values: Array(768).fill(0.01) };
const success = () => Response.json({ embedding: vector });
const service = request => createService({ env, request, wait: async () => {} });

test("rejects missing credentials and incompatible settings", () => {
    assert.throws(() => createService({ env: {} }), /GEMINI_API_KEY/);
    assert.throws(() => createService({ env: { ...env, EMBEDDING_DIMENSIONS: "0" } }), /dimensions/);
    assert.throws(() => createService({ env: { ...env, EMBEDDING_MODEL: "other" } }), /gemini/);
});

test("formats documents and queries for retrieval and returns metadata", async () => {
    const inputs = [];
    const client = service(async (url, options) => {
        const body = JSON.parse(options.body);
        inputs.push(body.content.parts[0].text);
        assert.equal(body.outputDimensionality, 768);
        assert.equal(options.headers["x-goog-api-key"], env.GEMINI_API_KEY);
        assert.ok(!url.includes(env.GEMINI_API_KEY));
        return success();
    });
    const doc = await client.embedMovie(movie);
    const query = await client.embedQuery(" space ");
    assert.deepEqual(inputs, ["title: Example | text: Plot: Space travel", "task: search result | query: space"]);
    assert.equal(doc.model, query.model);
    assert.equal(doc.vector.length, query.dimensions);
    assert.ok(doc.generatedAt instanceof Date);
});

test("rejects bad input before any request", async () => {
    let calls = 0;
    const client = service(() => calls++);
    await assert.rejects(client.embedQuery(" "), /non-empty/);
    await assert.rejects(client.embedMovies([movie, null]), /non-empty/);
    await assert.rejects(client.embedMovies([]), /Expected movies/);
    assert.equal(calls, 0);
});

test("rejects wrong dimensions, non-finite entries and zero vectors", async () => {
    for (const values of [[1], Array(768).fill(Infinity), Array(768).fill(0)]) {
        const client = service(async () => ({ ok: true, json: () => ({ embedding: { values } }) }));
        await assert.rejects(client.embedQuery("space"), /Invalid Gemini vector/);
    }
});

test("splits batches and rejects missing results", async () => {
    const sizes = [];
    const client = service(async (_, options) => {
        const { requests } = JSON.parse(options.body);
        sizes.push(requests.length);
        return Response.json({ embeddings: requests.map(() => vector) });
    });
    assert.equal((await client.embedMovies(Array(11).fill(movie))).length, 11);
    assert.deepEqual(sizes, [10, 1]);
    await assert.rejects(service(async () => Response.json({ embeddings: [] })).embedMovies([movie]), /batch size/);
});

test("honors Retry-After on 429", async () => {
    const delays = [];
    let calls = 0;
    const client = createService({ env, wait: async ms => delays.push(ms),
        request: async () => ++calls === 1 ? new Response(null, { status: 429, headers: { "Retry-After": "5" } }) : success() });
    await client.embedQuery("space");
    assert.equal(delays[0], 5000);
    assert.equal(calls, 2);
});

test("limits retries and hides provider errors", async () => {
    for (const [status, expected] of [[403, 1], [503, 3], [0, 3]]) {
        let calls = 0;
        const client = service(async () => {
            calls++;
            if (!status) throw new Error("sensitive");
            return new Response("sensitive", { status });
        });
        await assert.rejects(client.embedMovie(movie), error => !error.message.includes("sensitive"));
        assert.equal(calls, expected);
    }
});
