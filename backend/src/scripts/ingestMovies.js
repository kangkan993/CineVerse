const path = require("node:path");
require("dotenv").config({ path: path.join(__dirname, "../.env"), quiet: true });
const mongoose = require("mongoose");
const connect = require("../config/db");
const geminiConfig = require("../config/gemini");
const createService = require("../services/embeddingService");
const { loadMovies } = require("../services/movieCatalog");
const { current, fetchRows, ingestMovies } = require("../services/ingestMovies");

async function run() {
    const movies = await loadMovies();
    const config = geminiConfig();
    const verifyOnly = process.argv[2] === "--verify";
    if (!verifyOnly && Number(process.argv[2]) !== movies.length) {
        console.error("Confirm catalog size with npm run catalog:embed -- " + movies.length);
        process.exitCode = 1;
        return;
    }
    mongoose.set("autoCreate", false);
    mongoose.set("autoIndex", false);
    await connect();
    console.log("Target:", mongoose.connection.name + ".movies");
    if (!verifyOnly) {
        const result = await ingestMovies(movies, config, createService());
        console.log(JSON.stringify(result));
        if (result.failed.length) process.exitCode = 1;
    }
    const rows = await fetchRows(movies);
    const byId = new Map(rows.map(row => [row.movieId, row]));
    let valid = 0;
    for (const movie of movies) {
        const row = byId.get(movie.movieId);
        const ok = current(row, movie, config) && row.textHash === movie.textHash &&
            row.title === movie.title && row.embeddingText === movie.embeddingText;
        console.log(movie.movieId, movie.title, ok ? row.embedding.length : "missing or stale");
        if (ok) valid++;
    }
    console.log("Verified", valid, "of", movies.length, config.model);
    if (valid !== movies.length || rows.length !== movies.length) process.exitCode = 1;
}

run().catch(error => {
    console.error("Catalog check failed", error.name, error.code || "");
    process.exitCode = 1;
}).finally(() => mongoose.disconnect());
