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
    movie.embeddingText = [
        "Title: " + movie.title,
        "Plot: " + movie.description,
        "Genres: " + movie.genres.join(", "),
        movie.keywords.length && "Keywords: " + movie.keywords.join(", "),
        movie.themes.length && "Themes: " + movie.themes.join(", ")
    ].filter(Boolean).join("\n");
    movie.textHash = createHash("sha256").update(movie.embeddingText).digest("hex");
    return movie;
}

module.exports = prepareMovie;
