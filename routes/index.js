const express = require('express');
const router = express.Router();
const isLoggedin = require('../middleware/authMiddleware');
const Product = require('../models/Product');
const { getCart, getUserOrders, addToCart, removeFromCart, updateCartQuantity, checkout } = require('../controllers/orderController');
const { logoutUser } = require('../controllers/userController');

// Home Landing (Login / Register)
router.get('/', (req, res) => {
    let success = req.flash('success');
    let error = req.flash('error');
    res.render('index', {
        success: success.length > 0 ? success[0] : null,
        error: error.length > 0 ? error[0] : null
    });
});

// Shop Page
router.get('/shop', isLoggedin, async (req, res) => {
    try {
        const { sort, search, discount } = req.query;

        let queryObj = {};

        if (search) {
            queryObj.name = { $regex: search, $options: "i" };
        }

        if (discount === "true") {
            queryObj.discount = { $gt: 0 };
        }

        let sortObj = { createdAt: -1 };

        if (sort === "price-asc") {
            sortObj = { price: 1 };
        } else if (sort === "price-desc") {
            sortObj = { price: -1 };
        } else if (sort === "discount") {
            sortObj = { discount: -1 };
        }

        const products = await Product.find(queryObj).sort(sortObj);
        const user = req.user;
        const cartCount = user.cart ? user.cart.reduce((acc, i) => acc + (i.quantity || 1), 0) : 0;

        let success = req.flash('success');
        let error = req.flash('error');

        res.render('shop', {
            products,
            user,
            cartCount,
            sort: sort || "",
            search: search || "",
            discount: discount || "",
            success: success.length > 0 ? success[0] : null,
            error: error.length > 0 ? error[0] : null
        });
    } catch (err) {
        req.flash('error', err.message);
        res.render('shop', {
            products: [],
            user: req.user,
            cartCount: 0,
            sort: "",
            search: "",
            discount: "",
            success: null,
            error: err.message
        });
    }
});

// Cart & Checkout Routes
router.get('/addtocart/:id', isLoggedin, addToCart);
router.get('/cart/add/:id', isLoggedin, addToCart);
router.get('/cart/remove/:id', isLoggedin, removeFromCart);
router.get('/cart/update/:id', isLoggedin, updateCartQuantity);
router.post('/checkout', isLoggedin, checkout);
router.get('/checkout', isLoggedin, checkout);
router.get('/cart', isLoggedin, getCart);

// Orders Page
router.get('/orders', isLoggedin, getUserOrders);

// Logout
router.get('/logout', logoutUser);

module.exports = router;
