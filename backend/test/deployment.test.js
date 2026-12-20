const test = require("node:test")
const assert = require("node:assert/strict")
const { once } = require("node:events")
const webConfig = require("../src/config/web")
const { sharedConnection } = require("../src/config/connections")

const production = {
    VERCEL: "1", FRONTEND_ORIGIN: "https://cinema.example",
    JWT_KEY: "test-only", REDIS_URL: "rediss://redis.example",
    DB_CONNECTION_STRING: "mongodb://db.example/movies"
}

test("production requires a specific HTTPS origin and secure cookies", () => {
    const config = webConfig(production)
    assert.deepEqual(config.origins, [production.FRONTEND_ORIGIN])
    assert.deepEqual(config.cookie, { secure: true, httpOnly: true, sameSite: "lax", path: "/" })
    assert.equal(webConfig({}).cookie.secure, false)
    for (const origin of ["", "*", "http://cinema.example", "https://cinema.example/path"]) {
        assert.throws(() => webConfig({ ...production, FRONTEND_ORIGIN: origin }))
    }
})

test("concurrent callers share a connection, retry failures and reuse success", async () => {
    let calls = 0
    const connect = sharedConnection(() => calls === 2, async () => {
        if (++calls === 1) throw new Error("offline")
    })
    await assert.rejects(Promise.all([connect(), connect()]), /offline/)
    await Promise.all([connect(), connect()])
    await connect()
    assert.equal(calls, 2)
})

test("local CORS accepts both Vite ports and rejects unknown origins before login", async t => {
    const app = require("../src/server")
    const server = app.listen(0, "127.0.0.1")
    t.after(() => server.close())
    await once(server, "listening")
    const base = "http://127.0.0.1:" + server.address().port
    for (const origin of ["http://localhost:5173", "http://localhost:5174"]) {
        const res = await fetch(base + "/api/user/session", { headers: { origin } })
        assert.equal(res.status, 401)
        assert.equal(res.headers.get("access-control-allow-origin"), origin)
        assert.equal(res.headers.get("access-control-allow-credentials"), "true")
        assert.match(res.headers.get("cache-control"), /no-store/)
    }
    const blocked = await fetch(base + "/api/user/login", {
        method: "POST", headers: { origin: "https://untrusted.example" }
    })
    assert.equal(blocked.status, 403)
    assert.equal((await fetch(base + "/test")).status, 200)
})
