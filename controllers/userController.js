const User = require('../models/User');
const { generateAccessToken } = require('../utils/generateToken');

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days
};

const registerUser = async (req, res) => {
  try {
    const { name, email, password, contactNumber } = req.body;

    if (!name || !email || !password || !contactNumber) {
      if (req.xhr || req.headers.accept?.includes("json")) {
        return res.status(400).json({ success: false, message: "Please fill all required fields" });
      }
      req.flash("error", "Please fill all required fields.");
      return res.redirect("/");
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      if (req.xhr || req.headers.accept?.includes("json")) {
        return res.status(400).json({ success: false, message: "User already exists with this email" });
      }
      req.flash("error", "An account with this email already exists. Please log in.");
      return res.redirect("/");
    }

    const newUser = new User({
      name,
      email: email.toLowerCase(),
      password,
      contactNumber
    });
    await newUser.save();

    const token = generateAccessToken(newUser._id);
    res.cookie("token", token, cookieOptions);
    res.cookie("accessToken", token, cookieOptions);

    if (req.xhr || req.headers.accept?.includes("json")) {
      return res.status(201).json({ success: true, message: "User registered successfully", user: newUser, token });
    }

    req.flash("success", "Welcome to Scatch! Account created successfully.");
    res.redirect("/shop");
  } catch (error) {
    if (req.xhr || req.headers.accept?.includes("json")) {
      return res.status(500).json({ success: false, message: error.message });
    }
    req.flash("error", error.message || "Registration failed. Please try again.");
    res.redirect("/");
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      if (req.xhr || req.headers.accept?.includes("json")) {
        return res.status(400).json({ success: false, message: "Please provide email and password" });
      }
      req.flash("error", "Please provide email and password.");
      return res.redirect("/");
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      if (req.xhr || req.headers.accept?.includes("json")) {
        return res.status(400).json({ success: false, message: "Invalid email or password" });
      }
      req.flash("error", "Invalid email or password.");
      return res.redirect("/");
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      if (req.xhr || req.headers.accept?.includes("json")) {
        return res.status(400).json({ success: false, message: "Invalid email or password" });
      }
      req.flash("error", "Invalid email or password.");
      return res.redirect("/");
    }

    const token = generateAccessToken(user._id);
    res.cookie("token", token, cookieOptions);
    res.cookie("accessToken", token, cookieOptions);

    if (req.xhr || req.headers.accept?.includes("json")) {
      return res.status(200).json({ success: true, message: "Login successful", user, token });
    }

    req.flash("success", `Welcome back, ${user.name}!`);
    res.redirect("/shop");
  } catch (error) {
    if (req.xhr || req.headers.accept?.includes("json")) {
      return res.status(500).json({ success: false, message: error.message });
    }
    req.flash("error", error.message || "Login failed. Please try again.");
    res.redirect("/");
  }
};

const logoutUser = (req, res) => {
  res.clearCookie("token");
  res.clearCookie("accessToken");
  if (req.xhr || req.headers.accept?.includes("json")) {
    return res.status(200).json({ success: true, message: "Logged out successfully" });
  }
  req.flash("success", "Logged out successfully.");
  res.redirect("/");
};

module.exports = {
  registerUser,
  loginUser,
  logoutUser
};