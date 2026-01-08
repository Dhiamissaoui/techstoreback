const express = require('express');
const { deleteProductInPanier, updateMyPanier, getMyPanier } = require('../Controllers/Panier');
const { isAuth } = require('../Middelwares/isAuth');




const panierRouter = express.Router();

// Get user's panier
panierRouter.get('/getMyPanier', isAuth, getMyPanier);

// Delete a product from user's panier
panierRouter.delete('/deleteProductInPanier', isAuth, deleteProductInPanier);


// Update user's panier
panierRouter.post('/updateMyPanier', isAuth, updateMyPanier);

module.exports = panierRouter;
