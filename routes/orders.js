const express = require('express');
const { isAuth } = require('../Middelwares/isAuth');

const { updateOrderStatus, getOrders, createOrder } = require('../Controllers/orders');

const OrdersRouter = express.Router();



// UPDATE ORDER STATUS
OrdersRouter.put("/update/:id", isAuth, updateOrderStatus);

OrdersRouter.get('/getOrders', getOrders)

OrdersRouter.post('/createorder', isAuth, createOrder);

module.exports = OrdersRouter;