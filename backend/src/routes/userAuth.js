const express = require("express")
const { requireServices } = require("../config/connections")
const authRouter = express.Router()
const {signup, login, logout} = require("../controllers/userAuthController")
const userMiddleware = require("../middleware/userMiddleware")

authRouter.post('/signup', requireServices, signup)
authRouter.post('/login', requireServices, login)
authRouter.get('/session', userMiddleware, (req, res) => {
    res.set('Cache-Control', 'no-store')
    res.json({ emailId: req.result.emailId })
})
authRouter.post('/logout', userMiddleware, logout)

module.exports = authRouter