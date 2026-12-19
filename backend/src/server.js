const app = require("./app")
const main = require("./config/db")
const redisClient = require("./config/redis")


const initalizeConnection = async ()=>{
    try{

        await Promise.all([main(), redisClient.connect()]);
        console.log("DBs are Connected.")

        app.listen(process.env.PORT, ()=>{
            console.log(`Server is listening at port number ${process.env.PORT}`)
        })

    }
    catch(err){
        console.log("Error: "+ err);
    }
} 

initalizeConnection();