import "dotenv/config";
import { connectDB } from "./config/db.js";
import { User } from "./models/User.js";
import { Product } from "./models/Product.js";

const sampleProducts = [
  {
    name: "Wireless Mechanical Keyboard",
    description: "A compact 75% wireless keyboard with hot-swappable switches and RGB backlighting.",
    category: "Electronics",
    price: 89.99,
    stock: 45,
    imageUrl: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600",
  },
  {
    name: "LED Desk Lamp",
    description: "Dimmable USB desk lamp with 3 color modes and a memory function.",
    category: "Home & Living",
    price: 24.5,
    stock: 120,
    imageUrl: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600",
  },
  {
    name: "Smart Watch Series 5",
    description: "Fitness tracking, heart-rate monitoring and 7-day battery life in a sleek design.",
    category: "Electronics",
    price: 199.0,
    stock: 30,
    imageUrl: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600",
  },
  {
    name: "Stainless Steel Water Bottle",
    description: "Insulated 750ml bottle that keeps drinks cold for 24 hours or hot for 12.",
    category: "Sports & Outdoors",
    price: 19.99,
    stock: 200,
    imageUrl: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600",
  },
  {
    name: "Ergonomic Office Chair",
    description: "Breathable mesh back, adjustable lumbar support and headrest for long work sessions.",
    category: "Furniture",
    price: 249.0,
    stock: 15,
    imageUrl: "https://images.unsplash.com/photo-1580480055273-228ff5388ef8?w=600",
  },
  {
    name: "Noise-Cancelling Headphones",
    description: "Over-ear headphones with active noise cancellation and 30-hour battery life.",
    category: "Electronics",
    price: 149.99,
    stock: 40,
    imageUrl: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600",
  },
  {
    name: "Ceramic Coffee Mug Set",
    description: "Set of 4 handmade ceramic mugs, dishwasher and microwave safe.",
    category: "Home & Living",
    price: 34.0,
    stock: 80,
    imageUrl: "https://images.unsplash.com/photo-1511081692775-05d0f180a065?w=600",
  },
  {
    name: "Yoga Mat Non-Slip",
    description: "Eco-friendly 6mm thick mat with alignment lines and carrying strap.",
    category: "Sports & Outdoors",
    price: 29.99,
    stock: 90,
    imageUrl: "https://images.unsplash.com/photo-1592432678016-e910b452f9a2?w=600",
  },
  {
    name: "Oak Bookshelf",
    description: "5-tier solid oak bookshelf with a natural finish, 180cm tall.",
    category: "Furniture",
    price: 129.0,
    stock: 12,
    imageUrl: "https://images.unsplash.com/photo-1594620302200-9a762244a156?w=600",
  },
  {
    name: "Portable Bluetooth Speaker",
    description: "IPX7 waterproof speaker with 20 hours of playback and deep bass.",
    category: "Electronics",
    price: 59.99,
    stock: 60,
    imageUrl: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600",
  },
];

const run = async () => {
  await connectDB();

  await User.deleteMany({});
  await Product.deleteMany({});
  console.log("Cleared existing users and products.");

  const admin = await User.create({
    name: "Admin",
    email: "admin@store.com",
    password: "admin123",
    role: "admin",
  });
  const demo = await User.create({
    name: "Demo User",
    email: "user@store.com",
    password: "user123",
    role: "user",
  });

  await Product.insertMany(sampleProducts);

  console.log(`Created ${sampleProducts.length} products.`);
  console.log("Demo accounts:");
  console.log(`  Admin -> admin@store.com / admin123`);
  console.log(`  User  -> user@store.com / user123`);
  console.log(`  (both ids: admin=${admin._id}, user=${demo._id})`);

  process.exit(0);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});