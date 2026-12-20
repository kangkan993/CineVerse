const Movie = require("../models/movie");
const readCatalog = require("../utils/readCatalog");
const prepareMovie = require("../utils/prepareMovie");

async function loadMovies(file) {
    const rows = await readCatalog(file);
    const movies = [];
    for (const row of rows) {
        const movie = new Movie(prepareMovie(row));
        await movie.validate();
        const metadata = movie.toObject();
        delete metadata._id;
        movies.push(metadata);
    }
    return movies;
}

async function saveMovies(movies) {
    // Ensure the unique index exists before concurrent imports can write.
    await Movie.createIndexes();
    const operations = movies.map(({ movieId, ...metadata }) => ({
        updateOne: {
            filter: { movieId },
            update: { $set: metadata },
            upsert: true
        }
    }));
    return Movie.bulkWrite(operations, { ordered: false });
}

module.exports = { loadMovies, saveMovies };
