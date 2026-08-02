const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Owner"
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },
  name: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  stock: { type: Number, required: true },
  image: { type: String, default: "https://icon-library.com/images/anonymous-avatar-icon/anonymous-avatar-icon-25.jpg" },
  discount: { type: Number, default: 0 },
  bgcolor: { type: String, default: "#ffffff" },
  panelcolor: { type: String, default: "#731010" },
  textcolor: { type: String, default: "#000000" },

}, { timestamps: true });

module.exports = mongoose.model("Product", productSchema)