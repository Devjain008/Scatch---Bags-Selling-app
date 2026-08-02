const express = require('express');
const router = express.Router();
const isLoggedin = require('../middleware/authMiddleware');
const {
    addToCart,
    removeFromCart,
    updateCartQuantity,
    checkout,
    getUserOrders
} = require('../controllers/orderController');

router.get("/addtocart/:id", isLoggedin, addToCart);
router.get("/cart/add/:id", isLoggedin, addToCart);
router.get("/cart/remove/:id", isLoggedin, removeFromCart);
router.get("/cart/update/:id", isLoggedin, updateCartQuantity);
router.post("/checkout", isLoggedin, checkout);
router.get("/checkout", isLoggedin, checkout);
router.get("/", isLoggedin, getUserOrders);

module.exports = router;