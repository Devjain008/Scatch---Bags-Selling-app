const express = require("express");
const router = express.Router();

const isAdmin = require("../middleware/adminMiddleware");

const {
    renderAdminRegister,
    renderAdminDashboard,
    updateOrderStatus,
    renderLogin,
    renderCreateProduct,
    createOwner,
    loginOwner,
    logoutOwner,
    getOwners
} = require("../controllers/ownerController");

const { deleteProduct } = require("../controllers/productController");

// Admin Dashboard
router.get("/admin", isAdmin, renderAdminDashboard);

// Order Execution & Status Update
router.post("/order/status/:orderId", isAdmin, updateOrderStatus);

// Render Admin Create Product
router.get("/admin/createproduct", isAdmin, renderCreateProduct);

// Delete Product
router.post("/product/delete/:id", isAdmin, deleteProduct);

// Render & Handle Login
router.get("/login", renderLogin);
router.post("/login", loginOwner);

// Render & Handle Admin Registration
router.get("/register", renderAdminRegister);
router.post("/register", createOwner);
router.post("/create", createOwner);

// Admin Logout
router.get("/logout", logoutOwner);

// API View
router.get("/", getOwners);

module.exports = router;