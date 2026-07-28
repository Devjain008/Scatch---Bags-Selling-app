require('dotenv').config()
const express = require('express')
const app = express();
const connectDB = require('./config/db')
const PORT = process.env.PORT

connectDB();
app.use(express.json());

app.listen(PORT, () => {
  console.log('app is successfully running in port => 5000')
})
