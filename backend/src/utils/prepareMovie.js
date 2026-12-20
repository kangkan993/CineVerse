const { createHash } = require("node:crypto");

function clean(value) {
    return value.normalize("NFC").replace(/\s+/g, " ").trim();
}

function tags(values = []) {
    return [...new Set(values.map(clean).filter(Boolean))];
}

function prepareMovie(row) {
    const movie = {
        movieId: row.id,
        title: clean(row.title),
        description: clean(row.description),
        genres: tags(row.genres),
        keywords: tags(row.keywords),
        themes: tags(row.themes),
        year: row.year,
        language: row.language
    };
    // Display metadata stays outside the text used for embeddings.
    if (row.poster) movie.poster = row.poster;
    if (row.sourceUrl) movie.sourceUrl = row.sourceUrl;
    if (row.rating) movie.rating = Number(row.rating);
    if (row.ratingSource) movie.ratingSource = clean(row.ratingSource);
    if (row.overview) movie.overview = clean(row.overview);
    if (row.cast) movie.cast = tags(row.cast.split("|"));
    if (row.director) movie.director = clean(row.director);
    if (row.runtime) movie.runtime = Number(row.runtime);
    if (row.releaseDate) movie.releaseDate = row.releaseDate;

    movie.embeddingText = [
        "Title: " + movie.title,
        "Plot: " + movie.description,
        "Genres: " + movie.genres.join(", "),
        movie.keywords.length && "Keywords: " + movie.keywords.join(", "),
        movie.themes.length && "Themes: " + movie.themes.join(", ")
    ].filter(Boolean).join("\n");
    // Hash only the text sent for embedding. A poster change should leave this fingerprint unchanged.
    movie.textHash = createHash("sha256").update(movie.embeddingText).digest("hex");
    return movie;
}

module.exports = prepareMovie;
