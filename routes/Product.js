const express = require('express')
const { addProduct, getProducts, deleteProduct, updateProduct } = require('../Controllers/Product')
const upload = require("../Middelwares/multer");
const productRouter = express.Router()

productRouter.post('/addproduct', upload.single("image"), addProduct)
productRouter.put('/updateProduct/:id', upload.single("image"), updateProduct);

productRouter.get('/getProducts', getProducts)

productRouter.delete('/deleteProduct/:id', deleteProduct);










module.exports = productRouter
