const jwt = require("jsonwebtoken");
const User = require("../models/User");

const verifyRefreshToken = async (req, res, next) => {

    try {

        const refreshToken = req.cookies.refreshToken;

        if (!refreshToken) {

            return res.status(401).json({
                success: false,
                message: "Refresh token missing"
            });

        }

        const decoded = jwt.verify(
            refreshToken,
            process.env.JWT_REFRESH_SECRET
        );

        const user = await User.findById(decoded.id);

        if (!user) {

            return res.status(401).json({
                success: false,
                message: "User not found"
            });

        }

        if (user.refreshToken !== refreshToken) {

            return res.status(401).json({
                success: false,
                message: "Refresh token is invalid"
            });

        }

        req.user = user;

        next();

    } catch (err) {

        return res.status(401).json({
            success: false,
            message: "Invalid refresh token"
        });

    }

};

module.exports = verifyRefreshToken;