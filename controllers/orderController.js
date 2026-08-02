const User = require("../models/User");
const Product = require("../models/Product");
const Order = require("../models/Order");

const addToCart = async (req, res) => {
    try {
        const productId = req.params.id;
        const product = await Product.findById(productId);
        if (!product) {
            req.flash("error", "Product not found.");
            return res.redirect("/shop");
        }

        const user = await User.findById(req.user._id);

        if (!user.cart) {
            user.cart = [];
        }

        // Check if item already in cart
        const cartItemIndex = user.cart.findIndex(item => {
            if (!item) return false;
            if (item.product) {
                return item.product.toString() === productId || item.product._id?.toString() === productId;
            }
            return item.toString() === productId;
        });

        if (cartItemIndex > -1) {
            if (typeof user.cart[cartItemIndex] === 'object' && user.cart[cartItemIndex].quantity !== undefined) {
                user.cart[cartItemIndex].quantity += 1;
            } else {
                user.cart[cartItemIndex] = { product: productId, quantity: 2 };
            }
        } else {
            user.cart.push({ product: productId, quantity: 1 });
        }

        await user.save();
        req.flash("success", `"${product.name}" added to cart!`);
        res.redirect(req.headers.referer || "/shop");
    } catch (error) {
        req.flash("error", error.message || "Failed to add product to cart.");
        res.redirect("/shop");
    }
};

const removeFromCart = async (req, res) => {
    try {
        const productId = req.params.id;
        const user = await User.findById(req.user._id);

        user.cart = user.cart.filter(item => {
            if (!item) return false;
            if (item.product) {
                return item.product.toString() !== productId && item.product._id?.toString() !== productId;
            }
            return item.toString() !== productId;
        });
        await user.save();

        req.flash("success", "Item removed from cart.");
        res.redirect("/cart");
    } catch (error) {
        req.flash("error", error.message || "Failed to remove item.");
        res.redirect("/cart");
    }
};

const updateCartQuantity = async (req, res) => {
    try {
        const productId = req.params.id;
        const { action } = req.query; // 'inc' or 'dec'
        const user = await User.findById(req.user._id);

        const item = user.cart.find(item => {
            if (!item) return false;
            if (item.product) {
                return item.product.toString() === productId || item.product._id?.toString() === productId;
            }
            return item.toString() === productId;
        });

        if (item) {
            if (action === "inc") {
                item.quantity = (item.quantity || 1) + 1;
            } else if (action === "dec") {
                item.quantity = (item.quantity || 1) - 1;
                if (item.quantity <= 0) {
                    user.cart = user.cart.filter(i => {
                        if (i.product) return i.product.toString() !== productId;
                        return i.toString() !== productId;
                    });
                }
            }
            await user.save();
        }

        res.redirect("/cart");
    } catch (error) {
        req.flash("error", error.message);
        res.redirect("/cart");
    }
};

const getCart = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).populate("cart.product");

        let subtotal = 0;
        let totalDiscount = 0;

        const cartItems = [];
        if (user.cart && user.cart.length > 0) {
            user.cart.forEach(item => {
                if (item && item.product && typeof item.product === 'object' && item.product.name) {
                    cartItems.push(item);
                }
            });
        }

        cartItems.forEach(item => {
            const price = item.product.price || 0;
            const discount = item.product.discount || 0;
            const qty = item.quantity || 1;
            subtotal += price * qty;
            totalDiscount += (discount / 100 * price) * qty;
        });

        const platformFee = cartItems.length > 0 ? 20 : 0;
        const totalAmount = Math.max(0, subtotal - totalDiscount + platformFee);

        let success = req.flash("success");
        let error = req.flash("error");

        res.render("cart", {
            user,
            cartItems,
            subtotal: subtotal.toFixed(2),
            totalDiscount: totalDiscount.toFixed(2),
            platformFee,
            totalAmount: totalAmount.toFixed(2),
            success: success.length > 0 ? success[0] : null,
            error: error.length > 0 ? error[0] : null
        });
    } catch (error) {
        req.flash("error", error.message);
        res.redirect("/shop");
    }
};

const checkout = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).populate("cart.product");

        const cartItems = user.cart.filter(item => item.product != null);

        if (cartItems.length === 0) {
            req.flash("error", "Your cart is empty.");
            return res.redirect("/shop");
        }

        let subtotal = 0;
        let totalDiscount = 0;

        const orderProducts = cartItems.map(item => {
            const price = item.product.price;
            const discount = item.product.discount || 0;
            subtotal += price * item.quantity;
            totalDiscount += (discount / 100 * price) * item.quantity;

            return {
                product: item.product._id,
                quantity: item.quantity,
                price: price
            };
        });

        const platformFee = 20;
        const netTotal = Math.max(0, subtotal - totalDiscount + platformFee);

        const newOrder = await Order.create({
            userId: user._id,
            products: orderProducts,
            totalAmount: netTotal,
            discountAmount: totalDiscount,
            status: "Processing"
        });

        // Update product stock
        for (const item of cartItems) {
            await Product.findByIdAndUpdate(item.product._id, {
                $inc: { stock: -item.quantity }
            });
        }

        // Empty user cart and save order reference
        user.cart = [];
        user.order.push(newOrder._id);
        await user.save();

        req.flash("success", "🎉 Order placed successfully! Thank you for choosing Scatch.");
        res.redirect("/orders");
    } catch (error) {
        req.flash("error", error.message || "Failed to place order.");
        res.redirect("/cart");
    }
};

const getUserOrders = async (req, res) => {
    try {
        const orders = await Order.find({ userId: req.user._id })
            .populate("products.product")
            .sort({ createdAt: -1 });

        const user = req.user;
        const cartCount = user.cart ? user.cart.reduce((acc, i) => acc + i.quantity, 0) : 0;

        let success = req.flash("success");
        let error = req.flash("error");

        res.render("orders", {
            user,
            orders,
            cartCount,
            success: success.length > 0 ? success[0] : null,
            error: error.length > 0 ? error[0] : null
        });
    } catch (error) {
        req.flash("error", error.message);
        res.redirect("/shop");
    }
};

module.exports = {
    addToCart,
    removeFromCart,
    updateCartQuantity,
    getCart,
    checkout,
    getUserOrders
};
