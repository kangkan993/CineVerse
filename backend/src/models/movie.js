const mongoose = require("mongoose");
const { Schema } = mongoose;

const requiredText = { type: String, required: true, trim: true };
const movieSchema = new Schema({
    movieId: { ...requiredText, unique: true, immutable: true },
    title: requiredText,
    year: { type: Number, required: true, min: 1000, max: 9999, validate: Number.isInteger },
    language: { ...requiredText, lowercase: true },
    genres: { type: [requiredText], validate: values => values.length > 0 },
    keywords: [requiredText],
    themes: [requiredText],
    description: requiredText,
    embeddingText: requiredText,
    textHash: { ...requiredText, match: /^[a-f0-9]{64}$/ }
}, { timestamps: true });

module.exports = mongoose.model("movie", movieSchema);
