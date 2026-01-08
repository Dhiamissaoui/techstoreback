const mongoose = require("mongoose")

const ProductSchema = mongoose.Schema(
    {
        url: String,
        name: String,
        desc: String,
        price: Number,
    }
)

module.exports = mongoose.model('ProductSchema', ProductSchema)






