const mongoose = require("mongoose")
const connectMongo = require("./db")
const redis = require("./redis")

// Concurrent requests in one warm function share a single connection attempt.
// Cache each service separately so one failure never reconnects the healthy one.
function sharedConnection(ready, connect) {
    let pending
    return () => {
        if (pending) return pending
        if (ready()) return Promise.resolve()
        pending = Promise.resolve().then(connect).finally(() => { pending = undefined })
        return pending
    }
}

const mongoReady = sharedConnection(() => mongoose.connection.readyState === 1, connectMongo)
const redisReady = sharedConnection(() => redis.isReady, async () => {
    if (redis.isOpen) throw new Error("Redis reconnecting")
    await redis.connect()
})

async function connectServices() {
    await Promise.all([mongoReady(), redisReady()])
}

async function requireServices(req, res, next) {
    try {
        await connectServices()
    } catch {
        return res.status(503).json({ message: "Database connection unavailable" })
    }
    next()
}

module.exports = { connectServices, requireServices, sharedConnection }
