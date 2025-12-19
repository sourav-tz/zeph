// server.js (tomar code thekei, sudhu confirm korar jonno)
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { connectDB } from "./config/db.js";

import authRoutes, { ensureSellerUser } from "./routes/auth.js";
import productRoutes from "./routes/products.js";
import profileRoutes from "./routes/profile.js";
import cartRoutes from "./routes/cart.js";
import chatRoutes from "./routes/chatbot.js";
import orderRoutes from "./routes/order.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5005;

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Zeph backend running");
});

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/orders", orderRoutes);

connectDB().then(async () => {
  await ensureSellerUser();
  app.listen(PORT, () => {
    console.log(`🚀 Server started at port ${PORT}`);
  });
});
