// routes/auth.js
import express from "express";
import * as bcrypt from "bcryptjs";
import User from "../models/User.js";
import Profile from "../models/Profile.js";

const router = express.Router();

const SELLER_EMAIL = process.env.SELLER_EMAIL || "farmer@zeph.com";
const SELLER_PASSWORD = process.env.SELLER_PASSWORD || "farmer123"; // fallback

const publicUser = (user) => ({
  _id: user._id,
  email: user.email,
  role: user.role,
});

// SIGNUP – normal users only
router.post("/signup", async (req, res) => {
  try {
    const { email, password } = req.body;

    // 🔴 prevent UI signup with farmer email
    if (email === SELLER_EMAIL) {
      return res.status(400).json({
        error: "This email is reserved for the farmer account. Please use Sign In instead.",
      });
    }

    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(400).json({ error: "User already exists" });
    }

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ email, password: hashed, role: "buyer" });

    await Profile.create({ userId: user._id, email });

    return res.json({ user: publicUser(user) });
  } catch (err) {
    console.error("Signup error:", err);
    return res.status(500).json({ error: "Server error in signup" });
  }
});

// LOGIN – seller + buyer
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ error: "Invalid credentials" });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(400).json({ error: "Invalid credentials" });
    }

    return res.json({ user: publicUser(user) });
  } catch (err) {
    console.error("Login error:", err);
    return res.status(500).json({ error: "Server error in login" });
  }
});

// CHANGE PASSWORD (optional, keep as you had)
router.post("/change-password", async (req, res) => {
  try {
    const { email, oldPassword, newPassword } = req.body;

    if (!email || !oldPassword || !newPassword) {
      return res.status(400).json({ error: "All fields are required" });
    }

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: "User not found" });

    const match = await bcrypt.compare(oldPassword, user.password);
    if (!match) {
      return res.status(400).json({ error: "Old password is incorrect" });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    return res.json({ success: true });
  } catch (err) {
    console.error("Change password error:", err);
    return res
      .status(500)
      .json({ error: "Server error in changing password" });
  }
});

/**
 * 🔐 Ensure seller exists with env email + password
 * Call this once when server starts.
 */
export const ensureSellerUser = async () => {
  try {
    if (!SELLER_EMAIL || !SELLER_PASSWORD) {
      console.warn("SELLER_EMAIL or SELLER_PASSWORD missing in .env");
      return;
    }

    let user = await User.findOne({ email: SELLER_EMAIL });

    const hashed = await bcrypt.hash(SELLER_PASSWORD, 10);

    if (!user) {
      // create new seller
      user = await User.create({
        email: SELLER_EMAIL,
        password: hashed,
        role: "seller",
      });

      await Profile.create({ userId: user._id, email: SELLER_EMAIL });

      console.log("✅ Seller user created:", SELLER_EMAIL);
    } else {
      // update existing user to be seller + reset password from env
      user.role = "seller";
      user.password = hashed;
      await user.save();
      console.log("✅ Seller user updated from .env:", SELLER_EMAIL);
    }
  } catch (err) {
    console.error("❌ ensureSellerUser error:", err);
  }
};

export default router;