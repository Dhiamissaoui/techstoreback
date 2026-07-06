require('dotenv').config()
const cors = require('cors')
const express = require("express");
const connectDB = require('./config/connectDB');
const contactRouter = require("./routes/user");
const productRouter = require("./routes/Product");
const panierRouter = require("./routes/Panier");
const ordersRouter = require("./routes/orders");




const app = express();


app.use(cors({
    origin: ['http://localhost:3000', 'https://techstorego.netlify.app'],
    credentials: true
}))



const port = 5000;



connectDB();

app.use(express.json());

app.use('/user', contactRouter);
app.use('/product', productRouter);
app.use('/panier', panierRouter);
app.use('/orders', ordersRouter);
app.use("/uploads", express.static("uploads"));




app.listen(port, console.log(`server is running ${port}`))