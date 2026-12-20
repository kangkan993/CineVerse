const index = {
    name: "movie_embedding_cosine_768",
    type: "vectorSearch",
    definition: {
        fields: [
            { type: "vector", path: "embedding", numDimensions: 768, similarity: "cosine" },
            ...["movieId", "genres", "language", "year", "embeddingModel"].map(path => ({ type: "filter", path }))
        ]
    }
};

function compatible(existing) {
    return existing.type === index.type && index.definition.fields.every(required =>
        existing.latestDefinition?.fields?.some(field =>
            Object.entries(required).every(([key, value]) => field[key] === value)));
}

module.exports = { index, compatible };
