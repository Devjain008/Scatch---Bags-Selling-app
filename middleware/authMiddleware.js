const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Owner = require("../models/Owners");

const verifyAccessToken = async (req, res, next) => {
    try {
        const token =
            req.cookies.token ||
            req.cookies.accessToken ||
            req.cookies.ownerToken ||
            req.headers.authorization?.split(" ")[1];

        if (!token) {
            if (req.xhr || req.headers.accept?.includes("json")) {
                return res.status(401).json({ success: false, message: "Please login to proceed" });
            }
            req.flash("error", "You must be logged in to view this page.");
            return res.redirect("/");
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_ACCESS_SECRET || "access_secret_key_123456"
        );

        let user = await User.findById(decoded.id).select("-password");

        if (!user) {
            // Check if logged in user is a Store Owner
            const owner = await Owner.findById(decoded.id).select("-password");
            if (owner) {
                user = {
                    _id: owner._id,
                    name: owner.name,
                    email: owner.email,
                    cart: [],
                    isOwner: true
                };
            }
        }

        if (!user) {
            res.clearCookie("token");
            res.clearCookie("accessToken");
            res.clearCookie("ownerToken");
            if (req.xhr || req.headers.accept?.includes("json")) {
                return res.status(401).json({ success: false, message: "User not found" });
            }
            req.flash("error", "Session invalid. Please login again.");
            return res.redirect("/");
        }

        req.user = user;
        next();

    } catch (err) {
        res.clearCookie("token");
        res.clearCookie("accessToken");
        res.clearCookie("ownerToken");
        if (req.xhr || req.headers.accept?.includes("json")) {
            return res.status(401).json({ success: false, message: "Invalid or expired session" });
        }
        req.flash("error", "Session expired. Please login again.");
        return res.redirect("/");
    }
};

module.exports = verifyAccessToken;