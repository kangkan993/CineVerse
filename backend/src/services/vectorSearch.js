const mongoose = require("mongoose");
const { index } = require("../config/movieVectorIndex");

function buildPipeline({ queryVector, filters = {}, limit = 6, numCandidates = limit * 20, excludeIds = [] }) {
    const field = index.definition.fields[0];
    if (!Array.isArray(queryVector) || queryVector.length !== field.numDimensions ||
        !Array.from(queryVector).every(Number.isFinite) || !queryVector.some(v => v !== 0)) {
        throw new TypeError("Expected a nonzero 768-dimensional vector");
    }
    if (!Number.isInteger(limit) || limit < 1 || limit > 100 ||
        !Number.isInteger(numCandidates) || numCandidates < limit || numCandidates > 10000) {
        throw new RangeError("Invalid result or candidate count");
    }
    // Filter inside Atlas so excluded movies cannot take a place in the top six.
    const filter = buildFilter(filters, excludeIds);
    return [
        // numCandidates controls how many neighbors Atlas considers. limit controls how many it returns.
        { $vectorSearch: { index: index.name, path: field.path, queryVector, limit, numCandidates, filter } },
        // Return the similarity score and display fields while keeping the raw vector on the server.
        { $project: { _id: 0, movieId: 1, title: 1, description: 1, genres: 1, language: 1,
            year: 1, poster: 1, rating: 1, sourceUrl: 1, keywords: 1, themes: 1, score: { $meta: "vectorSearchScore" } } }
    ];
}

async function searchMovies(options) {
    return mongoose.connection.db.collection("movies").aggregate(buildPipeline(options)).toArray();
}

function buildFilter(filters, excludeIds = []) {
    const validString = value => typeof value === "string" && value.trim().length > 0;
    if (!Array.isArray(excludeIds) || !excludeIds.every(validString)) throw new TypeError("Invalid exclusions");
    const filter = { embeddingModel: "gemini-embedding-2" };
    if (!filters || Object.getPrototypeOf(filters) !== Object.prototype) throw new TypeError("Invalid filters");
    for (const [key, value] of Object.entries(filters)) {
        if (["genres", "language"].includes(key) && validString(value)) filter[key] = value.trim();
        else if (["minYear", "maxYear"].includes(key) && Number.isInteger(value) && value >= 1000 && value <= 9999) {
            filter.year ??= {};
            filter.year[key === "minYear" ? "$gte" : "$lte"] = value;
        } else throw new TypeError("Invalid movie filter");
    }
    if (filters.minYear > filters.maxYear) throw new RangeError("Invalid year range");
    if (excludeIds.length) filter.movieId = { $nin: excludeIds };
    return filter;
}

module.exports = { buildFilter, buildPipeline, searchMovies };
