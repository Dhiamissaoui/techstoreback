const mongoose = require("mongoose")

const panierSchema = mongoose.Schema(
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
        }
    }
)

module.exports = mongoose.model('panier', panierSchema)






