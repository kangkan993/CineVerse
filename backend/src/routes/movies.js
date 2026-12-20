const express = require("express");
const userMiddleware = require("../middleware/userMiddleware");
const Movie = require("../models/movie");
const redis = require("../config/redis");
const { parseSearch, semanticSearch } = require("../services/semanticSearch");

async function allowSearch(userId) {
    const key = "search:minute:" + userId;
    // NX sets the expiry only once. Later searches increase the count without restarting the minute.
    const [count] = await redis.multi().incr(key).expire(key, 60, "NX").exec();
    return count <= 10;
}

function createRouter(auth = userMiddleware, allow = allowSearch, search = semanticSearch) {
    const router = express.Router();
    router.post("/search", auth, async (req, res) => {
        let input;
        try {
            input = parseSearch(req.body);
        } catch (error) {
            return res.status(400).json({ message: error.message });
        }
        try {
            // Authentication supplies the user ID, so a caller cannot choose whose quota to use.
            if (!await allow(req.result._id)) {
                res.set("Retry-After", "60");
                return res.status(429).json({ message: "Search limit reached. Try again in a minute." });
            }
            const movies = await search(input);
            res.json({ movies, count: movies.length, filters: input.filters });
        } catch (error) {
            console.error("Movie search unavailable", error.name, error.code || "");
            res.status(503).json({ message: "Movie search is temporarily unavailable. Please try again later." });
        }
    });
    router.get("/", auth, async (req, res) => {
        try {
            const movies = await Movie.find({})
                .select("movieId title year genres poster rating -_id")
                .sort({ movieId: 1 })
                .lean();
            res.json({ movies });
        } catch (error) {
            console.error("Movie catalog unavailable", error.name);
            res.status(503).json({ message: "Movie catalog is temporarily unavailable." });
        }
    });

    router.get("/:id", auth, async (req, res) => {
        const { id } = req.params;
        if (!/^[a-zA-Z0-9_-]{1,64}$/.test(id)) {
            return res.status(400).json({ message: "Invalid movie ID." });
        }
        try {
            const movie = await Movie.findOne({ movieId: id })
                .select("movieId title year description overview genres language cast director runtime releaseDate poster rating ratingSource sourceUrl -_id")
                .lean();
            if (!movie) return res.status(404).json({ message: "Movie not found." });
            res.json({ movie });
        } catch (error) {
            console.error("Movie details unavailable", error.name);
            res.status(503).json({ message: "Movie details are temporarily unavailable." });
        }
    });

    return router;
}

module.exports = createRouter();
module.exports.createRouter = createRouter;
