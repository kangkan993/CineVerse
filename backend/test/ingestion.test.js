const test = require("node:test");
const assert = require("node:assert/strict");
const { ingestMovies } = require("../src/services/ingestMovies");
const { loadMovies } = require("../src/services/movieCatalog");

test("restart preserves batches, skips unchanged data and repairs stale vectors", async () => {
    const movies = (await loadMovies()).slice(0, 12);
    const config = { model: "gemini-embedding-2", dimensions: 768 };
    const data = new Map();
    const store = { read: async () => [...data.values()], save: async records => {
        for (const row of records) data.set(row.movieId, { ...data.get(row.movieId), ...row });
    }};
    let calls = 0;
    const service = { embedMovies: async batch => {
        if (++calls === 2) throw new Error("timeout");
        return batch.map(() => ({ ...config, vector: Array(768).fill(0.1), generatedAt: new Date() }));
    }};
    const run = () => ingestMovies(movies, config, service, store);
    assert.equal((await run()).failed.length, 1);
    assert.equal(data.size, 10);
    assert.equal((await run()).generated, 2);
    movies[0].year++;
    assert.equal((await run()).reused, 12);
    assert.equal(calls, 3);
    assert.equal(data.get(movies[0].movieId).year, movies[0].year);
    const rows = [...data.values()];
    rows[0].embedding = [0];
    rows[1].embeddingTextHash = "old";
    rows[2].embeddingModel = "old";
    assert.equal((await run()).generated, 3);
});
