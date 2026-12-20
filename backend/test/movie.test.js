const test = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const Movie = require("../src/models/movie");
const prepareMovie = require("../src/utils/prepareMovie");
const { loadMovies, saveMovies } = require("../src/services/movieCatalog");

const row = { id: "a", title: "  A  film ", description: "A\njourney",
    language: "en", genres: ["Drama", "Drama"], year: 2020, themes: ["Hope"] };

test("normalizes semantic fields and omits empty tags", () => {
    assert.equal(prepareMovie(row).embeddingText,
        "Title: A film\nPlot: A journey\nGenres: Drama\nThemes: Hope");
});

test("hash tracks semantic changes independently of filter metadata", () => {
    const { textHash } = prepareMovie(row);
    assert.equal(prepareMovie({ ...row, year: 2021, language: "fr" }).textHash, textHash);
    assert.notEqual(prepareMovie({ ...row, description: "A mystery" }).textHash, textHash);
});

test("schema rejects empty genres and fractional years", async () => {
    const movie = new Movie(prepareMovie({ ...row, genres: [], year: 2021.5 }));
    await assert.rejects(movie.validate(), error => Boolean(error.errors.genres && error.errors.year));
});

test("catalog prepares unique IDs without connecting", async () => {
    const movies = await loadMovies();
    assert.equal(new Set(movies.map(movie => movie.movieId)).size, movies.length);
    assert.equal(mongoose.connection.readyState, 0);
});

test("local MongoDB enforces uniqueness and updates existing metadata",
    { skip: !process.env.CATALOG_TEST_PORT }, async t => {
        const dbName = "catalog_test_" + new mongoose.Types.ObjectId();
        await mongoose.connect("mongodb://127.0.0.1:" + Number(process.env.CATALOG_TEST_PORT) + "/" + dbName,
            { serverSelectionTimeoutMS: 3000 });
        t.after(async () => {
            try { await mongoose.connection.dropDatabase(); }
            finally { await mongoose.disconnect(); }
        });
        const movies = await loadMovies();
        assert.equal((await saveMovies(movies)).upsertedCount, movies.length);
        const first = movies[0];
        const original = await Movie.findOne({ movieId: first.movieId });
        first.year += 1;
        assert.equal((await saveMovies(movies)).upsertedCount, 0);
        assert.equal(await Movie.countDocuments(), movies.length);
        assert.equal((await Movie.findById(original._id)).year, first.year);
        await assert.rejects(Movie.create(first), { code: 11000 });
    });

test("catalog entries have distinct IDs, poster links and complete credits", async () => {
    const movies = await loadMovies();
    assert.equal(new Set(movies.map(m => m.title + ":" + m.year)).size, movies.length);
    for (const movie of movies) {
        assert.ok(movie.director && movie.runtime && movie.releaseDate && movie.overview, movie.movieId);
        assert.equal(new Set(movie.cast).size, 3);
        assert.match(movie.poster, /^https:\/\//);
        assert.equal(movie.releaseDate.slice(0, 4), String(movie.year));
        assert.notEqual(movie.description, movie.overview);
    }
});
