import express from "express";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import CartItem from "../models/CartItem.js";
import Profile from "../models/Profile.js";

const router = express.Router();

/* ======================================
   CREATE ORDER (STATUS = ORDERED)
====================================== */
router.post("/", async (req, res) => {
  try {
    const { userId, items, total, paymentMethod } = req.body;

    if (!userId || !items?.length || !total || !paymentMethod) {
      return res.status(400).json({ error: "Missing data" });
    }

    // profile snapshot
    const profile = await Profile.findOne({ userId });
    if (!profile) {
      return res.status(400).json({ error: "Profile not found" });
    }

    // stock check
    for (const i of items) {
      const product = await Product.findById(i.productId);
      if (!product || product.stock < i.quantity) {
        return res.status(400).json({ error: "Stock issue" });
      }
      product.stock -= i.quantity;
      await product.save();
    }

    const order = await Order.create({
      user: userId,
      buyer: {
        name: profile.full_name,
        phone: profile.phone,
        email: profile.email,
        address: profile.address,
      },
      items: items.map(i => ({
        product: i.productId,
        quantity: i.quantity,
        price: i.price,
      })),
      total,
      paymentMethod,
      status: "ORDERED",
    });

    await CartItem.deleteMany({ userId });

    res.status(201).json(order);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

/* ======================================
   BUYER ORDERS
====================================== */
router.get("/user/:userId", async (req, res) => {
  try {
    const orders = await Order.find({ user: req.params.userId })
      .populate(
        "items.product",
        "name image_url price category"
      )
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

/* ======================================
   SELLER ORDERS  ✅ FIXED
====================================== */
router.get("/seller/:sellerId", async (req, res) => {
  try {
    const orders = await Order.find()
      .populate(
        "items.product",
        "name image_url price stock category" // 🔥 category added
      )
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

/* ======================================
   STATUS UPDATE
====================================== */
router.put("/:orderId/status", async (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ["ORDERED", "SHIPPED", "DELIVERED"];

    if (!allowed.includes(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.orderId,
      { status },
      { new: true }
    );

    res.json(order);
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

/* ======================================
   CANCEL ORDER
====================================== */
router.put("/:orderId/cancel", async (req, res) => {
  try {
    const order = await Order.findById(req.params.orderId).populate(
      "items.product",
      "stock"
    );

    if (!order || order.status === "DELIVERED") {
      return res.status(400).json({ error: "Cannot cancel" });
    }

    for (const it of order.items) {
      it.product.stock += it.quantity;
      await it.product.save();
    }

    order.status = "CANCELLED";
    await order.save();

    res.json({ success: true });
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

export default router;