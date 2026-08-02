const ownerService = require("../services/ownerServices");
const Owner = require("../models/Owners");
const Product = require("../models/Product");
const Order = require("../models/Order");
const { generateAccessToken } = require("../utils/generateToken");

const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 30 * 24 * 60 * 60 * 1000
};

const renderAdminRegister = (req, res) => {
    let success = req.flash("success");
    let error = req.flash("error");
    res.render("admin", {
        success: success.length > 0 ? success[0] : null,
        error: error.length > 0 ? error[0] : null,
        owner: req.owner || null,
        products: [],
        ordersCount: 0
    });
};

const renderAdminDashboard = async (req, res) => {
    try {
        const owner = req.owner;
        const products = await Product.find({ owner: owner._id }).sort({ createdAt: -1 });

        const ownerProductIds = products.map(p => p._id.toString());

        const allOrders = await Order.find()
            .populate("userId", "name email contactNumber")
            .populate("products.product")
            .sort({ createdAt: -1 });

        // Filter orders that contain at least one product belonging to this owner
        const orders = allOrders.filter(order => {
            return order.products.some(item => {
                return item.product && ownerProductIds.includes(item.product._id ? item.product._id.toString() : item.product.toString());
            });
        });

        let success = req.flash("success");
        let error = req.flash("error");

        res.render("admin", {
            owner,
            products,
            orders,
            success: success.length > 0 ? success[0] : null,
            error: error.length > 0 ? error[0] : null
        });
    } catch (err) {
        req.flash("error", err.message);
        res.redirect("/owners/login");
    }
};

const updateOrderStatus = async (req, res) => {
    try {
        const { orderId } = req.params;
        const { status } = req.body;

        const allowedStatuses = ["Processing", "Shipped", "Delivered", "Cancelled"];
        if (!allowedStatuses.includes(status)) {
            req.flash("error", "Invalid status selected.");
            return res.redirect("/owners/admin");
        }

        const order = await Order.findById(orderId);
        if (!order) {
            req.flash("error", "Order not found.");
            return res.redirect("/owners/admin");
        }

        order.status = status;
        order.userNotified = false; // Trigger notification alert for customer
        order.statusHistory.push({
            status,
            updatedAt: new Date(),
            message: `Order status updated to ${status}`
        });

        await order.save();

        req.flash("success", `Order #${order._id} status updated to "${status}" and customer notified!`);
        res.redirect("/owners/admin");
    } catch (err) {
        req.flash("error", err.message || "Failed to update order status.");
        res.redirect("/owners/admin");
    }
};

const renderLogin = (req, res) => {
    let success = req.flash("success");
    let error = req.flash("error");
    res.render("ownerLogin", {
        success: success.length > 0 ? success[0] : null,
        error: error.length > 0 ? error[0] : null
    });
};

const renderCreateProduct = (req, res) => {
    let success = req.flash("success");
    let error = req.flash("error");
    res.render("createProduct", {
        success: success.length > 0 ? success[0] : null,
        error: error.length > 0 ? error[0] : null,
        owner: req.owner
    });
};

const createOwner = async (req, res) => {
    try {
        const owner = await ownerService.createOwner(req.body);
        const token = generateAccessToken(owner._id);
        res.cookie("ownerToken", token, cookieOptions);
        res.cookie("accessToken", token, cookieOptions);

        if (req.xhr || req.headers.accept?.includes("json")) {
            return res.status(201).json({
                success: true,
                message: "Owner account created successfully",
                owner
            });
        }

        req.flash("success", "Admin account created successfully! Welcome.");
        res.redirect("/owners/admin");
    } catch (err) {
        if (req.xhr || req.headers.accept?.includes("json")) {
            return res.status(400).json({
                success: false,
                message: err.message
            });
        }
        req.flash("error", err.message);
        res.redirect("/owners/admin");
    }
};

const loginOwner = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            req.flash("error", "Please enter email and password.");
            return res.redirect("/owners/login");
        }

        const owner = await Owner.findOne({ email: email.toLowerCase() });
        if (!owner) {
            req.flash("error", "Invalid admin credentials.");
            return res.redirect("/owners/login");
        }

        const isMatch = await owner.comparePassword(password);
        if (!isMatch) {
            req.flash("error", "Invalid admin credentials.");
            return res.redirect("/owners/login");
        }

        const token = generateAccessToken(owner._id);
        res.cookie("ownerToken", token, cookieOptions);
        res.cookie("accessToken", token, cookieOptions);

        if (req.xhr || req.headers.accept?.includes("json")) {
            return res.status(200).json({ success: true, message: "Login successful", owner, token });
        }

        req.flash("success", `Welcome to Admin Panel, ${owner.name}!`);
        res.redirect("/owners/admin");
    } catch (err) {
        req.flash("error", err.message);
        res.redirect("/owners/login");
    }
};

const logoutOwner = (req, res) => {
    res.clearCookie("ownerToken");
    res.clearCookie("accessToken");
    req.flash("success", "Admin logged out successfully.");
    res.redirect("/owners/login");
};

const getOwners = async (req, res) => {
    try {
        const owners = await ownerService.getAllOwners();
        res.json({
            success: true,
            owners
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};

module.exports = {
    renderAdminRegister,
    renderAdminDashboard,
    updateOrderStatus,
    renderLogin,
    renderCreateProduct,
    createOwner,
    loginOwner,
    logoutOwner,
    getOwners
};