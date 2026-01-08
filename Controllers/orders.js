const ordersSchema = require('../models/Orders');
const Panier = require('../models/Panier');

exports.updateOrderStatus = async (req, res) => {
    try {
        const { status } = req.body;

        const updated = await ordersSchema.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        )
            .populate("user", "firstName lastName email")
            .populate("items.product", "name price url");

        res.send({ msg: "Order updated", updated });
    } catch (error) {
        res.status(500).send({ msg: "Update failed", error: error.message });
    }
}

exports.getOrders = async (req, res) => {
    try {
        const AllOrders = await ordersSchema.find().populate("user").populate("items.product");
        res.status(200).send({ msg: "orders loaded succesfully : ", AllOrders })
    } catch (error) {
        res.status(500).send({ msg: "geting order went wrong" })
    }
}
exports.createOrder = async (req, res) => {
    try {
 
        const panier = await Panier.findOne({ user: req.user._id });

        // Check if panier exists and has items
        if (!panier || !panier.items || panier.items.length === 0) {
            return res.status(400).send({ msg: "Panier is empty or does not exist" });
        }


        // Create new order with panier items
        const newOrder = new ordersSchema({
            items: panier.items,
            user: req.user._id,
            status: "Pending"
        });

        // Save the order
        await newOrder.save();

        // Clear the panier after order is created
        panier.items = [];
        await panier.save();

        res.status(200).send({
            msg: "Order created successfully",
            order: newOrder
        });
    } catch (error) {
        
        res.status(500).send({ msg: "Order creation failed", error: error.message });
    }
}