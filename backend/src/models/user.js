const mongoose = require("mongoose")
const {Schema} = mongoose

const userSchema = new Schema({
    fullName:{
        type: String,
        required: true,
        trim:true,
        minLength: 3,
        maxLength: 30
    },
    emailId:{
        type:String,
        required:true,
        unique:true,
        trim:true,
        lowercase:true,
        immutable:true
    },
    userName:{
        type:String,
        required:true,
        unique:true,
        minLength:4,
        maxLength:15
    },
    password:{
        type:String,
        required:true
    },
    role:{
        type:String,
        enum:['user','admin'],
        default: 'user'
    }
},{timestamps:true})

const User = mongoose.model("user", userSchema)

module.exports = User