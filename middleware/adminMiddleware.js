const Owner = require("../models/Owners");
const jwt = require("jsonwebtoken");

const isAdmin = async (req, res, next) => {
    try {
        const token =
            req.cookies.ownerToken ||
            req.cookies.token ||
            req.cookies.accessToken ||
            req.headers.authorization?.split(" ")[1];

        if (!token) {
            if (req.xhr || req.headers.accept?.includes("json")) {
                return res.status(401).json({ success: false, message: "Please login as admin" });
            }
            req.flash("error", "Admin login required.");
            return res.redirect("/owners/login");
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_ACCESS_SECRET || "access_secret_key_123456"
        );

        const owner = await Owner.findById(decoded.id).select("-password");

        if (!owner) {
            res.clearCookie("ownerToken");
            if (req.xhr || req.headers.accept?.includes("json")) {
                return res.status(403).json({ success: false, message: "Access denied" });
            }
            req.flash("error", "Admin user not found.");
            return res.redirect("/owners/login");
        }

        req.owner = owner;
        next();

    } catch (err) {
        res.clearCookie("ownerToken");
        if (req.xhr || req.headers.accept?.includes("json")) {
            return res.status(401).json({ success: false, message: "Unauthorized" });
        }
        req.flash("error", "Admin session expired. Please login again.");
        return res.redirect("/owners/login");
    }
};

module.exports = isAdmin;