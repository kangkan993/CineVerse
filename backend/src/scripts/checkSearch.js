const path = require("node:path");
require("dotenv").config({ path: path.join(__dirname, "../.env"), quiet: true });
const mongoose = require("mongoose");
const connect = require("../config/db");
const { parseSearch, semanticSearch } = require("../services/semanticSearch");

async function run() {
    await connect();
    const examples = [
        ["An emotional space journey about a father separated from his daughter", "Interstellar"],
        ["A tragic romance aboard a sinking ship", "Titanic"],
        ["A family haunted by supernatural forces in a farmhouse", "The Conjuring"]
    ];
    for (const [query, expected] of examples) {
        const movies = await semanticSearch(parseSearch({ query }));
        console.log(query, movies.map(m => [m.title, m.score.toFixed(4)]));
        if (movies.length !== 6 || !movies.slice(0, 3).some(m => m.title === expected) ||
            movies.some((m, i) => !Number.isFinite(m.score) || (i && m.score > movies[i-1].score) || "embedding" in m)) {
            process.exitCode = 1;
        }
    }
}

run().catch(error => {
    console.error("Live search check failed", error.name, error.code || "");
    process.exitCode = 1;
}).finally(() => mongoose.disconnect());
