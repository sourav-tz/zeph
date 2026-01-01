// server.js
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { connectDB } from "./config/db.js";

// Routes
import authRoutes, { ensureSellerUser } from "./routes/auth.js";
import productRoutes from "./routes/products.js";
import profileRoutes from "./routes/profile.js";
import cartRoutes from "./routes/cart.js";
import chatRoutes from "./routes/chatbot.js";
import orderRoutes from "./routes/order.js";
import predictRoutes from "./routes/predict.js"; // ML ROUTE
import reviewRoutes from "./routes/reviewRoutes.js";

import passport from "passport";
import "./config/passport.js";



dotenv.config();

const app = express();
const PORT = process.env.PORT || 5005;

/* ================= MIDDLEWARE ================= */
app.use(cors());
app.use(express.json());

/* ================= HEALTH CHECK ================= */
app.get("/", (req, res) => {
  res.send("✅ Zeph backend running");
});

/* ================= API ROUTES ================= */
app.use("/api/auth", authRoutes);
app.use(passport.initialize());
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/predict", predictRoutes); // ✅ PRICE PREDICTION


/* ================= START SERVER ================= */
connectDB()
  .then(async () => {
    await ensureSellerUser(); // auto-create seller
    app.listen(PORT, () => {
      console.log(`🚀 Server started at port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("DB connection failed", err);
    process.exit(1);
  });