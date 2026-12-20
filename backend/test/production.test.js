const test = require("node:test")
const assert = require("node:assert/strict")
const { once } = require("node:events")
const bcrypt = require("bcrypt")

// This file runs in an isolated Node test process. No real account or cloud connection is used.
test("production login, session refresh and logout through the Express export", async t => {
    const origin = "https://cinema.example"
    Object.assign(process.env, {
        VERCEL: "1", FRONTEND_ORIGIN: origin, JWT_KEY: "test-only",
        DB_CONNECTION_STRING: "mongodb://db.example/test", REDIS_URL: "rediss://redis.example"
    })
    const connections = require("../src/config/connections")
    t.mock.method(connections, "connectServices", async () => {})
    t.mock.method(connections, "requireServices", (req, res, next) => next())
    const user = { _id: "example", userName: "tester", emailId: "test@example.org",
        password: await bcrypt.hash("sample", 4) }
    t.mock.method(require("../src/models/user"), "findOne", async () => user)
    const redis = require("../src/config/redis")
    const blocked = new Set()
    t.mock.method(redis, "exists", async key => blocked.has(key))
    t.mock.method(redis, "set", async key => blocked.add(key))
    t.mock.method(redis, "expireAt", async () => true)
    const server = require("../src/app").listen(0, "127.0.0.1")
    t.after(() => server.close())
    await once(server, "listening")
    const base = "http://127.0.0.1:" + server.address().port + "/api/user/"
    const login = await fetch(base + "login", {
        method: "POST", headers: { origin, "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: "tester", password: "sample" })
    })
    assert.equal(login.status, 200)
    const header = login.headers.get("set-cookie")
    for (const flag of ["Secure", "HttpOnly", "SameSite=Lax", "Path=/", "Max-Age=3600"]) {
        assert.ok(header.includes(flag))
    }
    const headers = { origin, cookie: header.split(";")[0] }
    assert.equal((await fetch(base + "session", { headers })).status, 200)
    const logout = await fetch(base + "logout", { method: "POST", headers })
    assert.equal(logout.status, 200)
    assert.match(logout.headers.get("set-cookie"), /^token=; Path=\/; Expires=.*HttpOnly; Secure; SameSite=Lax/)
    assert.equal((await fetch(base + "session", { headers })).status, 401)
})
