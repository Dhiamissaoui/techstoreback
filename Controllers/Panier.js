
const Panier = require('../models/Panier');


exports.getMyPanier = async (req, res) => {
    try {
        const mypanier = await Panier.findOne({ user: req.user._id })
            .populate("items.product")
            .populate("user");

        res.status(200).send({ msg: 'My Panier', mypanier });
    } catch (error) {
        res.status(500).send("getproducts failed", error);
    }
}

exports.deleteProductInPanier = async (req, res) => {
    try {
        const { productId } = req.body;

        if (!productId) {
            return res.status(400).send({ msg: "Product ID is required" });
        }

        let mypanier = await Panier.findOne({ user: req.user._id });
        if (!mypanier) {
            return res.status(404).send({ msg: "Panier not found" });
        }

        // Remove product
        mypanier.items = mypanier.items.filter(
            (item) => item.product.toString() !== productId.toString()
        );

        await mypanier.save();

        res.status(200).send({ msg: "Product removed successfully", panier: mypanier });
    } catch (error) {
    
        res.status(500).send({ msg: "Failed to delete product", error });
    }
}

exports.updateMyPanier = async (req, res) => {
    try {
        const { cart } = req.body;

        if (!cart || !Array.isArray(cart)) {
            return res.status(400).send({ msg: "Cart must be an array" });
        }

        let mypanier = await Panier.findOne({ user: req.user._id });

        if (!mypanier) {
            mypanier = new Panier({
                user: req.user._id,
                items: []
            });
        }

        cart.forEach(item => {
            const productId = item.product?._id || item.product;
            if (!productId) return;

            const existing = mypanier.items.find(
                x => x.product.toString() === productId.toString()
            );

            if (existing) {
                if (item.quantity > 0) {
                    existing.qty = item.quantity; // replace quantity
                } else {
                    // remove if quantity 0
                    mypanier.items = mypanier.items.filter(
                        x => x.product.toString() !== productId.toString()
                    );
                }
            } else if (item.quantity > 0) {
                mypanier.items.push({ product: productId, qty: item.quantity });
            }
        });

        await mypanier.save();

        res.status(200).send({ msg: "Panier updated successfully", panier: mypanier });

    } catch (error) {
  
        res.status(500).send({ msg: "updateMyPanier failed", error });
    }
}