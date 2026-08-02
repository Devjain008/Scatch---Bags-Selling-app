const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const ownerSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true
    },

    email: {
        type: String,
        unique: true,
        required: true
    },

    password: {
        type: String,
        required: true
    },

    contact: {
        type: String,
        required: true
    },

    picture: {
        type: String,
        default: ""
    },

    gstNumber: {
        type: String,
        required: true
    },

    products: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product"
    }]

}, { timestamps: true });

ownerSchema.pre("save", async function () {
    if (!this.isModified("password")) return;
    this.password = await bcrypt.hash(this.password, 10);
});

ownerSchema.methods.comparePassword = async function (password) {

    return bcrypt.compare(password, this.password);

};

module.exports = mongoose.model("Owner", ownerSchema);