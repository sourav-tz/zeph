import express from "express";
import Review from "../models/Review.js";
import Order from "../models/Order.js";
import Profile from "../models/Profile.js";

const router = express.Router();

/**
 * ================================
 * POST /api/reviews
 * Create a review (buyer only)
 * ================================
 */
router.post("/", async (req, res) => {
  try {
    const { userId, productId, orderId, rating, comment } = req.body;

    // 1️⃣ basic validation
    if (!userId || !productId || !orderId || !rating) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    // 2️⃣ order exists?
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    // 3️⃣ order belongs to user?
    if (order.user.toString() !== userId) {
      return res.status(403).json({ message: "Not your order" });
    }

    // 4️⃣ order delivered?
    if (order.status !== "DELIVERED") {
      return res
        .status(400)
        .json({ message: "Review allowed only after delivery" });
    }

    // 5️⃣ already reviewed (double safety)
    const alreadyReviewed = await Review.findOne({ orderId, userId });
    if (alreadyReviewed) {
      return res
        .status(400)
        .json({ message: "Review already submitted" });
    }

    // 6️⃣ get profile (customer name)
    const profile = await Profile.findOne({ userId });
    if (!profile) {
      return res.status(404).json({ message: "Profile not found" });
    }

    // 7️⃣ create review
    const review = await Review.create({
      userId,
      profileId: profile._id,
      productId,
      orderId,
      rating,
      comment: comment || "",
    });

    return res.status(201).json(review);
  } catch (err) {
    console.error("Create review error:", err);
    return res.status(500).json({ message: "Server error" });
  }
});

/**
 * =====================================
 * GET /api/reviews/featured
 * Landing page
 * ✔ 4⭐ & 5⭐ only
 * ✔ One review per user
 * ✔ Latest review per user
 * =====================================
 */
router.get("/featured", async (req, res) => {
  try {
    const reviews = await Review.aggregate([
      // 1️⃣ only good reviews
      {
        $match: { rating: { $gte: 4 } },
      },

      // 2️⃣ newest first (CRITICAL)
      {
        $sort: { createdAt: -1 },
      },

      // 3️⃣ one review per user → newest taken
      {
        $group: {
          _id: "$userId",
          review: { $first: "$$ROOT" },
        },
      },

      // 4️⃣ flatten
      {
        $replaceRoot: { newRoot: "$review" },
      },

      // 5️⃣ global newest users
      {
        $sort: { createdAt: -1 },
      },

      // 6️⃣ landing limit
      {
        $limit: 3,
      },
    ]);

    // 7️⃣ populate profile (name + avatar)
    const populated = await Review.populate(reviews, {
      path: "profileId",
      select: "full_name avatar_url",
    });

    res.json(populated);
  } catch (err) {
    console.error("Featured reviews error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * =====================================
 * GET /api/reviews/product/:productId
 * Product details page
 * =====================================
 */
router.get("/product/:productId", async (req, res) => {
  try {
    const reviews = await Review.find({
      productId: req.params.productId,
    })
      .sort({ createdAt: -1 })
      .populate("profileId", "full_name avatar_url");

    res.json(reviews);
  } catch (err) {
    console.error("Product reviews error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;