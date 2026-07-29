require('dotenv').config()
const express = require('express')
const app = express();
const connectDB = require('./config/db')
const cookieParser = require('cookie-parser')
const ownerRoutes = require('./routes/ownerRoutes')
const productRoutes = require('./routes/productRoutes')
const orderRoutes = require('./routes/orderRoutes')
const userRoutes = require('./routes/userRoutes')
const PORT = process.env.PORT

connectDB();
app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({extended: true}))
app.use(express.static('public'))
app.set("view engine", "ejs")

app.use('/owners', ownerRoutes)
app.use('/products', productRoutes)
app.use('/orders', orderRoutes)
app.use('/users', userRoutes)

app.listen(PORT, () => {
  console.log('app is successfully running in port => 5000')
})
