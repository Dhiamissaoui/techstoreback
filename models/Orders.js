const mongoose = require("mongoose")

const ordersSchema = mongoose.Schema(
    {
        items: [
            {
                product: {
                    type: mongoose.Types.ObjectId,
                    ref: "ProductSchema"
                },
                qty: {
                    type: Number,
                    default: 1
                }
            }
        ],

        user: {
            type: mongoose.Types.ObjectId,
            ref: "RegisterSchema"
        },
        status: { type: String, default: "Pending" }

    }
)

module.exports = mongoose.model('order', ordersSchema)






