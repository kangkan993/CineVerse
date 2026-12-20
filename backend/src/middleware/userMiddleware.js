const { connectServices } = require("../config/connections")
const jwt = require("jsonwebtoken")
const User = require("../models/user")
const redisClient = require("../config/redis")

const userMiddleware = async(req,res,next)=>{

    try{

        const {token} = req.cookies

        if(!token)
            throw new Error("Cookie is not Exist")

        const payload = jwt.verify(token, process.env.JWT_KEY)
        const {_id} = payload

        if(!_id)
            throw new Error("Invalid Token")

        // Reject invalid tokens before opening database connections on a cold start.
        try {
            await connectServices()
        } catch {
            return res.status(503).json({ message: "Database connection unavailable" })
        }
        const result = await User.findOne({_id})

        if(!result)
            throw new Error("User Doesn't Exist")
        
        const isBlocked = await redisClient.exists(`token: ${token}`)

        if(isBlocked)
            throw new Error("Invalid Token.")

        req.result = result

        next();
    }
    catch(err){
        res.status(401).send("Unauthorized")
    }

}

module.exports = userMiddleware