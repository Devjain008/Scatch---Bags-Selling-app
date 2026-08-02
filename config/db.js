const mongoose = require("mongoose");
const dbgr = require("debug")("development:mongoose");

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        dbgr("MongoDB Connected");
    } catch (error) {
        dbgr("MongoDB Connection Failed:", error.message);
        process.exit(1); // Stop the server
    }
};

module.exports = connectDB;