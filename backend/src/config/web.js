function webConfig(env) {
    const production = env.VERCEL === "1" || env.NODE_ENV === "production"
    const origins = production ? [] : ["http://localhost:5173", "http://localhost:5174"]
    if (env.FRONTEND_ORIGIN) {
        const url = new URL(env.FRONTEND_ORIGIN)
        if (url.origin !== env.FRONTEND_ORIGIN || (production && url.protocol !== "https:")) {
            throw new Error("Invalid FRONTEND_ORIGIN")
        }
        origins.push(url.origin)
    }
    if (production) {
        for (const name of ["FRONTEND_ORIGIN", "DB_CONNECTION_STRING", "JWT_KEY", "REDIS_URL"]) {
            if (!env[name]?.trim()) throw new Error("Missing " + name)
        }
    }
    return {
        origins,
        cookie: { httpOnly: true, secure: production, sameSite: "lax", path: "/" }
    }
}

module.exports = webConfig
