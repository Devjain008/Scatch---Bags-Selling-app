const Product = require("../models/Product");
const Owner = require("../models/Owners");

const createProduct = async (req, res) => {
    try {
        const {
            name,
            description,
            price,
            stock,
            image,
            discount,
            bgcolor,
            panelcolor,
            textcolor
        } = req.body;

        if (!name || !description || !price || stock === undefined) {
            req.flash("error", "Please provide name, description, price, and stock quantity.");
            return res.redirect("/owners/admin/createproduct");
        }

        const product = await Product.create({
            owner: req.owner ? req.owner._id : undefined,
            name,
            description,
            price: Number(price),
            stock: Number(stock),
            image: image || "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&auto=format&fit=crop&q=80",
            discount: Number(discount) || 0,
            bgcolor: bgcolor || "#f3f4f6",
            panelcolor: panelcolor || "#1e293b",
            textcolor: textcolor || "#ffffff"
        });

        if (req.owner) {
            await Owner.findByIdAndUpdate(req.owner._id, {
                $push: { products: product._id }
            });
        }

        req.flash("success", `Product "${product.name}" created successfully!`);
        res.redirect("/owners/admin");
    } catch (error) {
        req.flash("error", error.message || "Failed to create product.");
        res.redirect("/owners/admin/createproduct");
    }
};

const deleteProduct = async (req, res) => {
    try {
        const productId = req.params.id;
        const product = await Product.findById(productId);

        if (!product) {
            req.flash("error", "Product not found.");
            return res.redirect("/owners/admin");
        }

        await Product.findByIdAndDelete(productId);

        if (req.owner) {
            await Owner.findByIdAndUpdate(req.owner._id, {
                $pull: { products: productId }
            });
        }

        req.flash("success", "Product deleted successfully.");
        res.redirect("/owners/admin");
    } catch (error) {
        req.flash("error", error.message || "Failed to delete product.");
        res.redirect("/owners/admin");
    }
};

module.exports = {
    createProduct,
    deleteProduct
};
