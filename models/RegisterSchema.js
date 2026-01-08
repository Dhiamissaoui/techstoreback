const mongoose = require("mongoose")

const RegisterSchema = mongoose.Schema(
    {
        firstName: String,
        lastName: String,
        email: String,
        phoneNum: Number,
        password: String,
        url: String,
        gender: {
            type: String,
            enum: ['male', 'female', 'other'],
            default: 'male'
        },
        role: {
            type: String,
            enum: ['admin', 'user'],
            default: 'user'
        }
    }
)

module.exports = mongoose.model('RegisterSchema', RegisterSchema)