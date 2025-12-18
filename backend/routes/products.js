// backend/routes/products.js
import express from "express";
import Product from "../models/Product.js";
import cloudinary from "../config/cloudinary.js";
import { uploadProduct } from "../middleware/uploadProduct.js";

const router = express.Router();

/* =====================================================
   GET all products
===================================================== */
router.get("/", async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.json(products);
  } catch (err) {
    console.error("Fetch products error:", err);
    res.status(500).json({ error: "Failed to fetch products" });
  }
});

/* =====================================================
   CREATE product (seller upload)
   🔥 multer-storage-cloudinary already uploads to Cloudinary
===================================================== */
router.post(
  "/",
  uploadProduct.single("image"),
  async (req, res) => {
    try {
      const { name, description, price, stock, category } = req.body;

      if (!req.file) {
        return res.status(400).json({ error: "Image is required" });
      }

      const product = await Product.create({
        name,
        description,
        price: Number(price),
        stock: Number(stock),
        category,
        image_url: req.file.path, // ✅ Cloudinary URL
      });

      res.json(product);
    } catch (err) {
      console.error("Create product error:", err);
      res.status(500).json({ error: "Product creation failed" });
    }
  }
);

/* =====================================================
   UPDATE stock
===================================================== */
router.patch("/:id/stock", async (req, res) => {
  try {
    console.log("🔥 STOCK ROUTE HIT:", req.params.id, req.body);

    const stock = Number(req.body.stock);

    if (Number.isNaN(stock)) {
      return res.status(400).json({ error: "Invalid stock value" });
    }

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { stock },
      { new: true }
    );

    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    res.json(product);
  } catch (err) {
    console.error("Stock update error:", err);
    res.status(500).json({ error: "Stock update failed" });
  }
});

/* =====================================================
   DELETE product + Cloudinary cleanup
===================================================== */
router.delete("/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    // 🔥 delete from cloudinary
    if (product.image_url) {
      const filename = product.image_url.split("/").pop(); // abc123.jpg
      const publicId = filename.split(".")[0];             // abc123

      await cloudinary.uploader.destroy(`products/${publicId}`);
    }

    await product.deleteOne();

    res.json({ success: true });
  } catch (err) {
    console.error("Delete product error:", err);
    res.status(500).json({ error: "Delete failed" });
  }
});

export default router;