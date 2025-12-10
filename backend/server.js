// server.js
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { connectDB } from "./config/db.js";

import authRoutes, { ensureSellerUser } from "./routes/auth.js";
import productRoutes from "./routes/products.js";
import profileRoutes from "./routes/profile.js";
import cartRoutes from "./routes/cart.js";
import chatRoutes from "./routes/chatbot.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5005;

// middlewares
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Zeph backend running");
});

// routes
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/chat", chatRoutes);

// start server
connectDB().then(async () => {
  //  create seller if missing, using SELLER_EMAIL + SELLER_PASSWORD from .env
  await ensureSellerUser();

  app.listen(PORT, () => {
    console.log(`🚀 Server started at port ${PORT}`);
  });
});