const app = require("./app")
const { connectServices } = require("./config/connections")

// Vercel invokes the exported app. Only local development needs a listening port.
module.exports = app
if (require.main === module && process.env.VERCEL !== "1") {
    connectServices().then(() => {
        const port = process.env.PORT || 5001
        console.log("DBs are Connected.")
        app.listen(port, () => console.log("Server is listening at port number " + port))
    }).catch(() => {
        console.error("Startup failed. Check MongoDB and Redis configuration.")
        process.exit(1)
    })
}
