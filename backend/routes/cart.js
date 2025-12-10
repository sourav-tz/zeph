import express from "express";
import CartItem from "../models/CartItem.js";
import Product from "../models/Product.js";

const router = express.Router();

// Get cart by user
router.get("/:userId", async (req, res) => {
  try {
    const items = await CartItem.find({ userId: req.params.userId }).populate("productId");
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: "Failed to load cart" });
  }
});

// Add to cart
router.post("/add", async (req, res) => {
  try {
    const { userId, productId, quantity } = req.body;

    let existing = await CartItem.findOne({ userId, productId });
    if (existing) {
      existing.quantity += quantity || 1;
      await existing.save();
      return res.json(existing);
    }

    const item = await CartItem.create({ userId, productId, quantity: quantity || 1 });
    res.json(item);
  } catch (err) {
    res.status(500).json({ error: "Failed to add to cart" });
  }
});

// Increase quantity
router.patch("/increase/:id", async (req, res) => {
  try {
    const item = await CartItem.findByIdAndUpdate(
      req.params.id,
      { $inc: { quantity: 1 } },
      { new: true }
    );
    res.json(item);
  } catch {
    res.status(500).json({ error: "Failed to increase quantity" });
  }
});

// Decrease quantity
router.patch("/decrease/:id", async (req, res) => {
  try {
    const item = await CartItem.findById(req.params.id);
    if (!item) return res.json({ error: "Item not found" });

    if (item.quantity <= 1) {
      await item.deleteOne();
      return res.json({ success: true });
    }

    item.quantity -= 1;
    await item.save();
    res.json(item);
  } catch {
    res.status(500).json({ error: "Failed to decrease quantity" });
  }
});

// Remove item
router.delete("/remove/:id", async (req, res) => {
  try {
    await CartItem.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch {
    res.status(500).json({ error: "Failed to remove item" });
  }
});

export default router;