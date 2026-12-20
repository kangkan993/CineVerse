const fs = require("node:fs");
const path = require("node:path");
const { pipeline } = require("node:stream/promises");
const csv = require("csv-parser");

const defaultFile = path.join(__dirname, "../data/movies.csv");
const required = ["id", "title", "year", "language", "genres", "description"];

function list(value = "") {
    return [...new Set(value.split("|").map(item => item.trim()).filter(Boolean))];
}

async function readCatalog(file = defaultFile) {
    const ids = new Set();
    const movies = [];
    const parser = csv({
        strict: true,
        maxRowBytes: 65536,
        mapHeaders: ({ header }) => header.trim(),
        mapValues: ({ value }) => value.trim()
    });

    await pipeline(fs.createReadStream(file), parser, async rows => {
        for await (const row of rows.iterator({ destroyOnReturn: false })) {
            const position = "Movie record " + (movies.length + 1);
            for (const key of required) {
                if (!row[key]) throw new Error(position + " missing " + key);
            }
            if (ids.has(row.id)) throw new Error(position + " duplicate ID " + row.id);
            if (!/^[1-9]\d{3}$/.test(row.year)) throw new Error(position + " invalid year");
            const genres = list(row.genres);
            if (!genres.length) throw new Error(position + " empty genres");
            ids.add(row.id);
            movies.push({ ...row, year: Number(row.year), genres, keywords: list(row.keywords), themes: list(row.themes) });
        }
    });
    if (!movies.length) throw new Error("Empty movie catalog");
    return movies;
}

module.exports = readCatalog;
