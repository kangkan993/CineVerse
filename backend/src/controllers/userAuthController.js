const User = require("../models/user")
const validateInfo = require("../utils/validator")
const jwt = require("jsonwebtoken")
const redisClient = require("../config/redis")
const bcrypt = require("bcrypt")


// Register

const signup = async(req, res)=>{

    try{

        validateInfo(req.body)

        const {fullName, emailId, userName, password} = req.body
        const passwordHash = await bcrypt.hash(password, 10)

        await User.create({fullName, emailId, userName, password: passwordHash})

        res.status(201).send("User registered successfully")
    }
    catch(err){
        res.status(400).send("Error: "+ err)
    }
}

// Login

const login = async (req, res) => {
    const {identifier, emailId, userName, password} = req.body || {}
    const input = identifier ?? emailId ?? userName

    if (typeof input !== "string" || !input.trim() || typeof password !== "string" || !password) {
        return res.status(401).send("Invalid credentials")
    }

    try {
        const value = input.trim()
        // Prefer the registered email if a username also looks like that address.
        let user = value.includes("@") ? await User.findOne({emailId: value.toLowerCase()}) : null
        if (!user) {
            user = await User.findOne({userName: value})
        }

        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).send("Invalid credentials")
        }

        const token = jwt.sign(
            {_id: user._id, emailId: user.emailId, userName: user.userName},
            process.env.JWT_KEY,
            {expiresIn: 3600}
        )

        res.cookie("token", token, {...req.app.locals.sessionCookie, maxAge: 3600000})
        res.json({emailId: user.emailId})
    } catch {
        res.status(500).send("Unable to sign in")
    }
}

// Logout

const logout = async(req, res)=>{

    try{

        const {token} = req.cookies
        const payload = jwt.decode(token)

        await redisClient.set(`token: ${token}`, "Blocked")
        await redisClient.expireAt(`token: ${token}`, payload.exp)

        res.clearCookie("token", req.app.locals.sessionCookie)
        res.send("Logout Successfully")
    }
    catch(err){
        res.status(503).send("Error: "+ err)
    }

}

module.exports = {signup, login, logout}