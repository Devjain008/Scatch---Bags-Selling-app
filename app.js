require("dotenv").config();

const express = require("express");
const path = require("path");
const cookieParser = require("cookie-parser");
const expressSession = require("express-session");
const flash = require("connect-flash");

const connectDB = require("./config/db");

const ownerRoutes = require("./routes/ownerRoutes");
const productRoutes = require("./routes/productRoutes");
const orderRoutes = require("./routes/orderRoutes");
const userRoutes = require("./routes/userRoutes");
const indexRoutes = require("./routes/index");

const app = express();

// Database
connectDB();

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use(expressSession({
    secret: process.env.SESSION_SECRET || "scatch_secret_session_key_998877",
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false }
}));
app.use(flash());
app.use(express.static(path.join(__dirname, "public")));

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Global locals for views
app.use((req, res, next) => {
    res.locals.success = req.flash("success")[0] || null;
    res.locals.error = req.flash("error")[0] || null;
    next();
});

// Routes
app.use("/owners", ownerRoutes);
app.use("/products", productRoutes);
app.use("/orders", orderRoutes);
app.use("/", userRoutes);
app.use("/", indexRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});