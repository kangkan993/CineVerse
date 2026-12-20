const express = require("express")
const cors = require("cors")
const path = require("node:path")
require("dotenv").config({ path: path.join(__dirname, ".env") })
const cookieParser = require("cookie-parser")
const authRouter = require("./routes/userAuth")

const app = express()

// middleware
const allowedOrigins = [
    "http://localhost:5173",
    "http://localhost:5174",
];

app.use(
    cors({
        origin: (origin, callback) => {

            if (!origin || allowedOrigins.includes(origin)) {
                callback(null, true);
            } else {
                callback(new Error("Not allowed by CORS"));
            }

        },

        credentials: true,
    })
);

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