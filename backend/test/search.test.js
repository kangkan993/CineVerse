const test = require("node:test");
const assert = require("node:assert/strict");
const express = require("express");
const { once } = require("node:events");
const { parseSearch } = require("../src/services/semanticSearch");
const { createRouter } = require("../src/routes/movies");

test("parses common language and year constraints, respecting explicit filters", () => {
    assert.deepEqual(parseSearch({ query: " Korean thrillers released after 2020 " }).filters,
        { language: "ko", minYear: 2021 });
    assert.deepEqual(parseSearch({ query: "movies released in 2010" }).filters,
        { minYear: 2010, maxYear: 2010 });
    assert.deepEqual(parseSearch({ query: "films before 2000", filters: { maxYear: 1995 } }).filters,
        { maxYear: 1995 });
});

test("invalid inputs cannot reach embedding or search", () => {
    for (const body of [null, {}, { query: " " }, { query: [] }, { query: "a".repeat(501) },
        { query: "space", limit: 99 }, { query: "space", filters: { genres: { $ne: "" } } },
        { query: "film", filters: { minYear: 2021, maxYear: 1999 } }]) {
        assert.throws(() => parseSearch(body));
    }
});

async function endpoint(t, app) {
    const server = app.listen(0, "127.0.0.1");
    t.after(() => server.close());
    await once(server, "listening");
    return body => fetch("http://127.0.0.1:" + server.address().port + "/api/movies/search", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body)
    });
}

test("mounted app rejects missing login cookies", async t => {
    const post = await endpoint(t, require("../src/app"));
    assert.equal((await post({ query: "space" })).status, 401);
});

test("HTTP validation, authenticated identity, results, empty search, rate limit and outage", async t => {
    const app = express();
    app.use(express.json());
    let calls = 0;
    let allowed = true;
    const auth = (req, res, next) => { req.result = { _id: "test-user" }; next(); };
    const allow = async id => { assert.equal(id, "test-user"); return allowed; };
    const results = Array.from({ length: 6 }, (_, i) => ({ movieId: String(i), score: 1 - i / 10 }));
    app.use("/api/movies", createRouter(auth, allow, async ({ query }) => {
        calls++;
        if (query === "error") throw new Error("private provider details");
        return query === "none" ? [] : results;
    }));
    const post = await endpoint(t, app);
    assert.equal((await post({ query: "" })).status, 400);
    assert.equal(calls, 0);
    assert.deepEqual(await (await post({ query: "space" })).json(), { movies: results, count: 6, filters: {} });
    assert.deepEqual((await (await post({ query: "none" })).json()).movies, []);
    const error = await post({ query: "error" });
    assert.equal(error.status, 503);
    assert.doesNotMatch(await error.text(), /private/);
    allowed = false;
    assert.equal((await post({ query: "space" })).status, 429);
    assert.equal(calls, 3);
});
