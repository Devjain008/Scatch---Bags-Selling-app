require('dotenv').config();
const mongoose = require('mongoose');
const Owner = require('./models/Owners');
const Product = require('./models/Product');

async function seed() {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/scatch');
        console.log('Connected to MongoDB for seeding...');

        let owner = await Owner.findOne({ email: 'admin@scatch.com' });
        if (!owner) {
            owner = await Owner.create({
                name: 'Scatch Admin',
                email: 'admin@scatch.com',
                password: 'adminpassword123',
                contact: '+1 800 555 0199',
                gstNumber: '22AAAAA0000A1Z5',
                picture: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80'
            });
            console.log('Created Admin Owner:', owner.email);
        }

        const count = await Product.countDocuments();
        if (count === 0) {
            const sampleProducts = [
                {
                    owner: owner._id,
                    name: 'Royal Midnight Duffel',
                    description: 'Handcrafted full-grain Italian leather duffel bag with gold-plated brass zippers and velvet lining.',
                    price: 14999,
                    stock: 25,
                    image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&auto=format&fit=crop&q=80',
                    discount: 15,
                    bgcolor: '#0f172a',
                    panelcolor: '#1e293b',
                    textcolor: '#f8fafc'
                },
                {
                    owner: owner._id,
                    name: 'Tuscan Tan Leather Backpack',
                    description: 'Ergonomic vegetable-tanned leather backpack with padded 16" laptop sleeve and brass hardware.',
                    price: 8999,
                    stock: 40,
                    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&auto=format&fit=crop&q=80',
                    discount: 10,
                    bgcolor: '#451a03',
                    panelcolor: '#78350f',
                    textcolor: '#fef3c7'
                },
                {
                    owner: owner._id,
                    name: 'Vintage Cognac Tote',
                    description: 'Minimalist luxury leather tote bag designed for daily elegance and durability.',
                    price: 6499,
                    stock: 30,
                    image: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=600&auto=format&fit=crop&q=80',
                    discount: 20,
                    bgcolor: '#312e81',
                    panelcolor: '#1e1b4b',
                    textcolor: '#e0e7ff'
                },
                {
                    owner: owner._id,
                    name: 'Onyx Executive Messenger',
                    description: 'Sleek matte black leather messenger bag featuring quick-release magnetic buckles.',
                    price: 11299,
                    stock: 15,
                    image: 'https://images.unsplash.com/photo-1544816155-12df9643f363?w=600&auto=format&fit=crop&q=80',
                    discount: 5,
                    bgcolor: '#172554',
                    panelcolor: '#1e3a8a',
                    textcolor: '#dbeafe'
                }
            ];

            const inserted = await Product.insertMany(sampleProducts);
            await Owner.findByIdAndUpdate(owner._id, {
                $push: { products: { $each: inserted.map(p => p._id) } }
            });
            console.log(`Seeded ${inserted.length} sample luxury products.`);
        } else {
            console.log(`Products already exist (${count} items).`);
        }

        mongoose.connection.close();
    } catch (err) {
        console.error('Seeding error:', err);
        process.exit(1);
    }
}

seed();
