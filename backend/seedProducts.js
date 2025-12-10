import mongoose from "mongoose";
import dotenv from "dotenv";
import Product from "./models/Product.js";

dotenv.config();

mongoose
  .connect(process.env.MONGO_URI, { dbName: "test" })
  .then(() => console.log("MongoDB Atlas Connected"))
  .catch((err) => console.log(err));

const products = [
  // 1. Vegetables
  {
    name: "Organic Carrots",
    description: "Fresh, locally grown carrots full of vitamins.",
    price: 39,
    category: "Vegetables",
    stock: 50,
    image_url: "https://images.pexels.com/photos/143133/pexels-photo-143133.jpeg"
  },
  {
    name: "Tomatoes Bundle",
    description: "Juicy, red tomatoes perfect for salads and curry.",
    price: 49,
    category: "Vegetables",
    stock: 40,
    image_url: "https://images.pexels.com/photos/8390/food-tomatoes.jpg"
  },
  {
    name: "Fresh Spinach Leaves",
    description: "Clean and ready-to-cook spinach leaves.",
    price: 25,
    category: "Vegetables",
    stock: 35,
    image_url: "https://images.pexels.com/photos/1435895/pexels-photo-1435895.jpeg"
  },
  {
    name: "Broccoli",
    description: "Crisp and healthy green broccoli.",
    price: 60,
    category: "Vegetables",
    stock: 22,
    image_url: "https://images.pexels.com/photos/1437587/pexels-photo-1437587.jpeg"
  },

  // 2. Fruits
  {
    name: "Strawberries",
    description: "Sweet and fresh strawberries from local farms.",
    price: 150,
    category: "Fruits",
    stock: 25,
    image_url: "https://images.pexels.com/photos/302478/pexels-photo-302478.jpeg"
  },
  {
    name: "Red Apples",
    description: "Crunchy, juicy red apples rich in fiber.",
    price: 120,
    category: "Fruits",
    stock: 60,
    image_url: "https://images.pexels.com/photos/102104/pexels-photo-102104.jpeg"
  },
  {
    name: "Bananas",
    description: "Naturally ripened bananas, perfect for energy.",
    price: 40,
    category: "Fruits",
    stock: 80,
    image_url: "https://images.pexels.com/photos/41957/banana-tropical-fruit-yellow-ripe-41957.jpeg"
  },
  {
    name: "Mangoes",
    description: "Premium sweet mangoes directly from farms.",
    price: 180,
    category: "Fruits",
    stock: 30,
    image_url: "https://images.pexels.com/photos/6157001/pexels-photo-6157001.jpeg"
  },
  {
    name: "Oranges",
    description: "Fresh oranges rich in Vitamin-C.",
    price: 90,
    category: "Fruits",
    stock: 50,
    image_url: "https://images.pexels.com/photos/42059/background-citrus-close-up-delicious-42059.jpeg"
  },

  // 3. Dairy & Farm Products
  {
    name: "Organic Eggs (12 pcs)",
    description: "Farm fresh brown eggs.",
    price: 90,
    category: "Farm Products",
    stock: 100,
    image_url: "https://images.pexels.com/photos/162712/eggs-egg-shell-cracked-egg-162712.jpeg"
  },
  {
    name: "Whole Milk (1L)",
    description: "Pure farm milk without preservatives.",
    price: 55,
    category: "Farm Products",
    stock: 70,
    image_url: "https://images.pexels.com/photos/106131/pexels-photo-106131.jpeg"
  },
  {
    name: "Organic Honey",
    description: "Raw natural honey directly from bee farms.",
    price: 220,
    category: "Farm Products",
    stock: 40,
    image_url: "https://images.pexels.com/photos/208537/pexels-photo-208537.jpeg"
  },
  {
    name: "Butter (Salted)",
    description: "Smooth, pure salted butter.",
    price: 85,
    category: "Farm Products",
    stock: 35,
    image_url: "https://images.pexels.com/photos/318820/pexels-photo-318820.jpeg"
  },

  // 4. Grocery Essentials
  {
    name: "Basmati Rice (5kg)",
    description: "Long grain aromatic basmati rice.",
    price: 450,
    category: "Grocery",
    stock: 90,
    image_url: "https://images.pexels.com/photos/4198020/pexels-photo-4198020.jpeg"
  },
  {
    name: "Wheat Flour (5kg)",
    description: "Stone-ground fresh wheat flour.",
    price: 220,
    category: "Grocery",
    stock: 110,
    image_url: "https://images.pexels.com/photos/4197842/pexels-photo-4197842.jpeg"
  },
  {
    name: "Sugar (1kg)",
    description: "Premium white sugar.",
    price: 45,
    category: "Grocery",
    stock: 150,
    image_url: "https://images.pexels.com/photos/4198021/pexels-photo-4198021.jpeg"
  },
  {
    name: "Cooking Oil (1L)",
    description: "Refined sunflower cooking oil.",
    price: 110,
    category: "Grocery",
    stock: 70,
    image_url: "https://images.pexels.com/photos/4198019/pexels-photo-4198019.jpeg"
  },

  // 5. Snacks
  {
    name: "Potato Chips",
    description: "Crispy salted potato chips.",
    price: 20,
    category: "Snacks",
    stock: 200,
    image_url: "https://images.pexels.com/photos/4109231/pexels-photo-4109231.jpeg"
  },
  {
    name: "Chocolate Cookies",
    description: "Soft, chewy cookies loaded with chocolate.",
    price: 60,
    category: "Snacks",
    stock: 100,
    image_url: "https://images.pexels.com/photos/230325/pexels-photo-230325.jpeg"
  },
  {
    name: "Peanut Butter",
    description: "Protein-rich creamy peanut butter.",
    price: 150,
    category: "Snacks",
    stock: 45,
    image_url: "https://images.pexels.com/photos/4110256/pexels-photo-4110256.jpeg"
  }
];

async function seed() {
  await Product.deleteMany({});
  await Product.insertMany(products);
  console.log("🌱 Product seeding completed!");
  process.exit();
}

seed();