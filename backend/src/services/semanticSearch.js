const createEmbeddingService = require("./embeddingService");
const { buildFilter, searchMovies } = require("./vectorSearch");
const { index } = require("../config/movieVectorIndex");
const geminiConfig = require("../config/gemini");

const languages = {
    korean: "ko", english: "en", hindi: "hi", japanese: "ja", french: "fr", spanish: "es",
    assamese: "as", bengali: "bn", tamil: "ta", telugu: "te", kannada: "kn", malayalam: "ml"
};

function parseSearch(body) {
    if (!body || typeof body.query !== "string" || Object.keys(body).some(k => !["query", "filters"].includes(k))) {
        throw new TypeError("Send a query and optional filters.");
    }
    const query = body.query.trim().replace(/\s+/gu, " ");
    if (query.length > 500 || !/[\p{L}\p{N}]/u.test(query)) {
        throw new TypeError("Enter a movie search with 1–500 characters.");
    }
    const { filters = {} } = body;
    buildFilter(filters);
    // Keep explicit filters. The ??= assignments below fill only missing values from the query.
    const parsed = { ...filters };
    const language = query.toLowerCase().match(/\b(korean|english|hindi|japanese|french|spanish|assamese|bengali|tamil|telugu|kannada|malayalam)(?:-language)?\s+(?:movies?|films?|thrillers?|dramas?|comedies|romances?|horror|action|sci-fi)\b/);
    if (language) parsed.language ??= languages[language[1]];
    const year = query.match(/\b(?:released\s+)?(after|before|since|released in)\s+((?:19|20)\d{2})\b/i);
    if (year) {
        // Atlas uses inclusive bounds, so “after 2020” starts at 2021 and “since 2020” starts at 2020.
        const mode = year[1].toLowerCase();
        const value = Number(year[2]);
        if (mode !== "before") parsed.minYear ??= value + Number(mode === "after");
        if (mode === "before" || mode === "released in") parsed.maxYear ??= value - Number(mode === "before");
    }
    buildFilter(parsed);
    return { query, filters: parsed };
}

let client;
async function semanticSearch({ query, filters }) {
    if (geminiConfig().dimensions !== index.definition.fields[0].numDimensions) {
        throw new Error("Embedding configuration does not match Atlas");
    }
    // Reuse the client so concurrent searches share its request timer. Each query gets its own vector.
    client ??= createEmbeddingService();
    const { vector } = await client.embedQuery(query);
    return searchMovies({ queryVector: vector, filters, limit: 6 });
}

module.exports = { parseSearch, semanticSearch };
