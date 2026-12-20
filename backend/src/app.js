const express = require("express")
const cors = require("cors")
const path = require("node:path")
require("dotenv").config({ path: path.join(__dirname, ".env") })
const cookieParser = require("cookie-parser")
const authRouter = require("./routes/userAuth")

const app = express()

const { origins, cookie } = require("./config/web")(process.env)
app.locals.sessionCookie = cookie
app.use((req, res, next) => {
    const origin = req.get("Origin")
    if (origin && !origins.includes(origin)) {
        return res.status(403).json({ message: "Origin not allowed" })
    }
    next()
})
app.use(cors({ origin: origins, credentials: true }))
app.use("/api", (req, res, next) => {
    res.set("Cache-Control", "private, no-store")
    next()
})

app.use(express.json())
app.use(cookieParser())




app.get("/test", (req, res) => {
    res.json({
        message: "Backend is working"
    });
});

// routes
app.use('/api/user', authRouter)


app.use("/api/movies", require("./routes/movies"))

module.exports = app;