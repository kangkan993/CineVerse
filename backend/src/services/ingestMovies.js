const Movie = require("../models/movie");
const { saveMovies } = require("./movieCatalog");

// Reuse a stored vector only if its text and model settings still match and its values are usable.
function current(row, movie, config) {
    return row?.embeddingTextHash === movie.textHash &&
        row.embeddingModel === config.model &&
        row.embeddingDimensions === config.dimensions &&
        row.embeddingGeneratedAt instanceof Date &&
        Array.isArray(row.embedding) && row.embedding.length === config.dimensions &&
        row.embedding.every(Number.isFinite) && row.embedding.some(n => n !== 0);
}

async function fetchRows(movies) {
    return Movie.find({ movieId: { $in: movies.map(m => m.movieId) } })
        .select("+embedding").lean();
}

async function ingestMovies(movies, config, service, { read = fetchRows, save = saveMovies } = {}) {
    const summary = { generated: 0, reused: 0, failed: [] };
    for (let start = 0; start < movies.length; start += 10) {
        const batch = movies.slice(start, start + 10);
        const existing = new Map((await read(batch)).map(row => [row.movieId, row]));
        const pending = [];
        const metadata = [];
        for (const movie of batch) {
            const row = existing.get(movie.movieId);
            if (!current(row, movie, config)) pending.push(movie);
            else {
                summary.reused++;
                // Filter-only changes do not require a new embedding.
                if (Object.keys(movie).some(k => JSON.stringify(movie[k]) !== JSON.stringify(row[k]))) {
                    metadata.push(movie);
                }
            }
        }
        if (metadata.length) await save(metadata);
        if (!pending.length) continue;
        try {
            const results = await service.embedMovies(pending);
            // Gemini returns vectors in request order. Match each result to the same position in pending.
            const records = pending.map((movie, index) => {
                const { vector, model, dimensions, generatedAt } = results[index];
                const record = { ...movie, embedding: vector, embeddingModel: model,
                    embeddingDimensions: dimensions, embeddingGeneratedAt: generatedAt,
                    embeddingTextHash: movie.textHash };
                if (!current(record, movie, config)) throw new Error("Invalid embedding");
                return record;
            });
            await save(records);
            summary.generated += records.length;
        } catch (error) {
            const reason = /^Gemini embedding request failed \(HTTP \d+\)$/.test(error.message)
                ? error.message : error.name;
            summary.failed.push({ ids: pending.map(m => m.movieId), reason });
        }
    }
    return summary;
}

module.exports = { current, fetchRows, ingestMovies };
