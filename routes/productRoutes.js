const express = require('express');
const router = express.Router();
const isAdmin = require('../middleware/adminMiddleware');
const { createProduct, deleteProduct } = require('../controllers/productController');

router.post("/create", isAdmin, createProduct);
router.post("/add", isAdmin, createProduct);
router.post("/delete/:id", isAdmin, deleteProduct);

module.exports = router;