const path = require("node:path");
const { setTimeout: wait } = require("node:timers/promises");
const mongoose = require("mongoose");
require("dotenv").config({ path: path.join(__dirname, "../.env"), quiet: true });
const connect = require("../config/db");
const { index, compatible } = require("../config/movieVectorIndex");
const { searchMovies } = require("../services/vectorSearch");

async function run() {
    await connect();
    const movies = mongoose.connection.db.collection("movies");
    console.log(movies.namespace, index.name);
    const getIndex = async () => (await movies.listSearchIndexes(index.name).toArray())[0];
    let existing = await getIndex();
    if (!existing) {
        if (process.argv[2] !== "--create") throw new Error("Index missing. Run npm run vector:setup");
        await movies.createSearchIndex(index);
        console.log("Creation requested");
    }
    for (let attempt = 0; attempt < 60; attempt++) {
        existing = await getIndex();
        if (existing?.status === "FAILED") throw new Error("Index build failed. Check Atlas Search details.");
        if (existing?.latestDefinition && !compatible(existing)) throw new Error("Index definition conflict. No changes made.");
        if (existing?.status === "READY" && existing.queryable && compatible(existing)) {
            const seed = await movies.findOne({ movieId: "cv001" }, { projection: { embedding: 1, movieId: 1 } });
            if (!seed) throw new Error("Missing cv001 test movie");
            const queryVector = seed.embedding;
            const results = await searchMovies({ queryVector });
            const filtered = await searchMovies({ queryVector, filters: { genres: "Sci-Fi", language: "en", minYear: 1990 },
                excludeIds: [seed.movieId] });
            if (results[0]?.movieId === seed.movieId && results[0].score > 0.999 && results.length === 6 &&
                results.every((r, i) => Number.isFinite(r.score) && (!i || r.score <= results[i-1].score) && !("embedding" in r)) &&
                filtered.length && filtered.every(r => r.movieId !== seed.movieId && r.genres.includes("Sci-Fi") &&
                    r.language === "en" && r.year >= 1990)) {
                console.log("READY and queryable. Top six including self:", results.map(r => [r.title, r.score]));
                console.log("Filtered results excluding seed:", filtered.map(r => r.title));
                return;
            }
        }
        if (attempt % 6 === 0) console.log("Waiting for index and sample results:", existing?.status);
        await wait(5000);
    }
    throw new Error("Verification timed out. Retry npm run vector:verify");
}

run().catch(error => {
    console.error(error.name, error.codeName || error.code || "", error.constructor === Error && !error.code ? error.message : "");
    process.exitCode = 1;
}).finally(() => mongoose.disconnect());
