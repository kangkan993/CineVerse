const mongoose = require('mongoose')

async function main(){
    await mongoose.connect(process.env.DB_CONNECTION_STRING, { maxPoolSize: 5, serverSelectionTimeoutMS: 8000 })
}

module.exports = main