function geminiConfig(env = process.env) {
    const apiKey = env.GEMINI_API_KEY?.trim();
    const model = env.EMBEDDING_MODEL || "gemini-embedding-2";
    const dimensions = Number(env.EMBEDDING_DIMENSIONS || 768);
    if (!apiKey) throw new Error("Missing GEMINI_API_KEY");
    if (model !== "gemini-embedding-2") throw new Error("Expected gemini-embedding-2");
    if (![768, 1536, 3072].includes(dimensions)) throw new Error("Unsupported embedding dimensions");
    return { apiKey, model, dimensions };
}

module.exports = geminiConfig;
