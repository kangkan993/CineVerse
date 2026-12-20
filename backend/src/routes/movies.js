const express = require("express");
const userMiddleware = require("../middleware/userMiddleware");
const redis = require("../config/redis");
const { parseSearch, semanticSearch } = require("../services/semanticSearch");

async function allowSearch(userId) {
    const key = "search:minute:" + userId;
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
    return router;
}

module.exports = createRouter();
module.exports.createRouter = createRouter;
