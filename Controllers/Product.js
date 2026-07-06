const ProductsSchema = require("../models/ProductsSchema");

// ---------------------
// ADD PRODUCT
// ---------------------
exports.addProduct = async (req, res) => {
    try {
        const productData = {
            ...req.body
        };

        // If an image was uploaded
        if (req.file) {
            productData.url = `/uploads/${req.file.filename}`;
        }

        const newProduct = new ProductsSchema(productData);
        await newProduct.save();

        res.status(200).send({ msg: "product added successfully", newProduct });

    } catch (error) {
        res.status(500).send("product not added: " + error.message);
    }
};

// ---------------------
// GET ALL PRODUCTS
// ---------------------
exports.getProducts = async (req, res) => {
    try {
    
        const allProducts = await ProductsSchema.find();
        res.status(200).send({ msg: "list of products", allProducts });
    } catch (error) {
        res.status(500).send("getProducts failed: " + error.message);
    }
};

// ---------------------
// DELETE PRODUCT
// ---------------------
exports.deleteProduct = async (req, res) => {
    try {
        const deletedProduct = await ProductsSchema.findByIdAndDelete(req.params.id);

        if (!deletedProduct) {
            return res.status(404).send({ msg: "product not found" });
        }

        res.status(200).send({ msg: "product deleted successfully" });

    } catch (error) {
        res.status(500).send({
            msg: "problem deleting product",
            error: error.message
        });
    }
};

// ---------------------
// UPDATE PRODUCT (with optional new image)
// ---------------------
exports.updateProduct = async (req, res) => {
    try {
        const updatedData = { ...req.body };

        // If a new image is uploaded
        if (req.file) {
            updatedData.url = `/uploads/${req.file.filename}`;
        }

        await ProductsSchema.findByIdAndUpdate(req.params.id, { $set: updatedData });

        res.status(200).send({ msg: "product updated successfully" });

    } catch (error) {
        res.status(500).send("product not updated: " + error.message);
    }
};
