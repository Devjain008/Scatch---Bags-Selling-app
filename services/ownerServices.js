const Owner = require("../models/Owners");
const bcrypt = require("bcryptjs");

const createOwner = async (data) => {
    const { name, email, password, contact, gstNumber, picture } = data;

    const existingOwner = await Owner.findOne({ email: email.toLowerCase() });

    if (existingOwner) {
        throw new Error("Owner already exists with this email.");
    }

    const owner = await Owner.create({
        name,
        email: email.toLowerCase(),
        password,
        contact,
        gstNumber,
        picture: picture || undefined
    });

    return owner;
};

const getAllOwners = async () => {
    return await Owner.find().populate("products");
};

module.exports = {
    createOwner,
    getAllOwners
};