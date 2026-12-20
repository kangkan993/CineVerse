const test = require("node:test");
const assert = require("node:assert/strict");
const { index, compatible } = require("../src/config/movieVectorIndex");
const { buildPipeline } = require("../src/services/vectorSearch");
const queryVector = Array(768).fill(0.01);

test("index requires the configured vector shape, metric and filter fields", () => {
    const saved = { type: "vectorSearch", latestDefinition: structuredClone(index.definition) };
    assert.ok(compatible(saved));
    saved.latestDefinition.fields[0].similarity = "dotProduct";
    assert.equal(compatible(saved), false);
    saved.latestDefinition.fields[0].similarity = "cosine";
    saved.latestDefinition.fields[0].numDimensions = 384;
    assert.equal(compatible(saved), false);
    saved.latestDefinition.fields[0].numDimensions = 768;
    saved.latestDefinition.fields.pop();
    assert.equal(compatible(saved), false);
});

test("defaults to six scored movies without raw embeddings", () => {
    const [{ $vectorSearch: search }, { $project: projection }] = buildPipeline({ queryVector });
    assert.equal(search.limit, 6);
    assert.equal(search.numCandidates, 120);
    assert.equal(search.path, "embedding");
    assert.equal(search.index, index.name);
    assert.equal(projection.embedding, undefined);
    assert.deepEqual(projection.score, { $meta: "vectorSearchScore" });
});

test("uses metadata and exclusions before ranking", () => {
    const [stage] = buildPipeline({ queryVector, limit: 3, numCandidates: 60, excludeIds: ["cv001"],
        filters: { minYear: 2000, maxYear: 2024, language: "en", genres: "Drama" } });
    assert.deepEqual(stage.$vectorSearch.filter, { year: { $gte: 2000, $lte: 2024 },
        language: "en", genres: "Drama", movieId: { $nin: ["cv001"] }, embeddingModel: "gemini-embedding-2" });
});

test("rejects invalid vectors, filters and candidate counts", () => {
    for (const options of [{ queryVector: [] }, { queryVector: Array(768).fill(0) },
        { queryVector: Array(768).fill(NaN) }, { limit: 0 }, { numCandidates: 2 }, { excludeIds: [1] },
        { filters: { genres: { $ne: "" } } }, { filters: { minYear: 2024, maxYear: 2020 } }]) {
        assert.throws(() => buildPipeline({ queryVector, ...options }));
    }
});
