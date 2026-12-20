const path = require("node:path");
const mongoose = require("mongoose");
const connect = require("../config/db");
const { loadMovies, saveMovies } = require("../services/movieCatalog");

async function run() {
    const [mode, file, ...extra] = process.argv.slice(2);
    if (!["--preview", "--write"].includes(mode) || extra.length) {
        throw new Error("Use --preview or --write followed by an optional CSV path.");
    }
    const movies = await loadMovies(file);
    console.log("Validated " + movies.length + " movies.");
    if (mode === "--preview") {
        console.log(movies[0].embeddingText);
        return;
    }
    require("dotenv").config({ path: path.join(__dirname, "../.env"), quiet: true });
    if (!process.env.DB_CONNECTION_STRING) throw new Error("Missing DB_CONNECTION_STRING");
    try {
        await connect();
        const result = await saveMovies(movies);
        console.log("Inserted " + result.upsertedCount + ", matched " + result.matchedCount);
    } catch (error) {
        throw new Error("MongoDB import failed (" + error.name + "). Check connection, indexes and write access. Partial writes can be retried.");
    } finally {
        await mongoose.disconnect();
    }
}

run().catch(error => {
    console.error(error.message);
    process.exitCode = 1;
});
