import express from "express";
import * as bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Profile from "../models/Profile.js";
import { sendOTPEmail } from "../utils/sendEmail.js";

const router = express.Router();

const SELLER_EMAIL = process.env.SELLER_EMAIL || "farmer@zeph.com";
const SELLER_PASSWORD = process.env.SELLER_PASSWORD || "zephina";

const JWT_SECRET = process.env.JWT_SECRET || "supersecretkey";
const JWT_EXPIRE = "7d";

/* ---------------- HELPERS ---------------- */
console.log("🔥 AUTH ROUTES FILE LOADED");

const publicUser = (user) => ({
  _id: user._id,
  email: user.email,
  role: user.role,
});

const isStrongPassword = (password) => {
  const regex =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?#&])[A-Za-z\d@$!%*?#&]{8,}$/;
  return regex.test(password);
};

/* ---------------- SIGNUP ---------------- */

router.post("/signup", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (email === SELLER_EMAIL) {
      return res.status(400).json({
        error:
          "This email is reserved for the farmer account. Please sign in instead.",
      });
    }

    if (!isStrongPassword(password)) {
      return res.status(400).json({
        error:
          "Password must be at least 8 characters and include uppercase, lowercase, number, and special character.",
      });
    }

    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(400).json({ error: "User already exists" });
    }

    const hashed = await bcrypt.hash(password, 10);

    const user = await User.create({
      email,
      password: hashed,
      role: "buyer",
    });

    await Profile.create({ userId: user._id, email });

    return res.json({ success: true });
  } catch (err) {
    console.error("Signup error:", err);
    return res.status(500).json({ error: "Server error in signup" });
  }
});

/* ---------------- SEND OTP (PASSWORD CHECK FIRST) ---------------- */

router.post("/send-otp", async (req, res) => {
  console.log("🔥 SEND OTP ROUTE HIT");

  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ error: "User not found" });
    }

    // 🔐 PASSWORD CHECK FIRST
    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      return res.status(400).json({ error: "Wrong password" });
    }

    // ✅ PASSWORD OK → SEND OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    user.otp = otp;
    user.otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 min
    await user.save();

    await sendOTPEmail(email, otp);

    return res.json({
      success: true,
      message: "OTP sent to email",
    });
  } catch (err) {
    console.error("Send OTP error:", err);
    return res.status(500).json({ error: "Failed to send OTP" });
  }
});

/* ---------------- VERIFY OTP + LOGIN ---------------- */

router.post("/verify-otp-login", async (req, res) => {
  try {
    const { email, password, otp } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ error: "User not found" });
    }

    // 🔢 OTP CHECK FIRST
    if (!user.otp || user.otp !== otp) {
      return res.status(400).json({ error: "Invalid OTP" });
    }

    if (user.otpExpiry < new Date()) {
      return res.status(400).json({ error: "OTP expired" });
    }

    // 🔐 PASSWORD CHECK AFTER OTP
    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      return res.status(400).json({ error: "Wrong password" });
    }

    // ✅ CLEAR OTP
    user.otp = null;
    user.otpExpiry = null;
    await user.save();

    // 🔐 ISSUE JWT
    const token = jwt.sign(
      { userId: user._id, role: user.role },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRE }
    );

    return res.json({
      token,
      user: publicUser(user),
    });
  } catch (err) {
    console.error("OTP Login error:", err);
    return res.status(500).json({ error: "Login failed" });
  }
});

/* ---------------- CHANGE PASSWORD ---------------- */

router.post("/change-password", async (req, res) => {
  try {
    const { email, oldPassword, newPassword } = req.body;

    if (!email || !oldPassword || !newPassword) {
      return res.status(400).json({ error: "All fields are required" });
    }

    if (!isStrongPassword(newPassword)) {
      return res.status(400).json({
        error:
          "New password must contain uppercase, lowercase, number, special character and be 8+ chars.",
      });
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

/* ---------------- ENSURE SELLER ---------------- */

export const ensureSellerUser = async () => {
  try {
    let user = await User.findOne({ email: SELLER_EMAIL });
    const hashed = await bcrypt.hash(SELLER_PASSWORD, 10);

    if (!user) {
      user = await User.create({
        email: SELLER_EMAIL,
        password: hashed,
        role: "seller",
      });

      await Profile.create({ userId: user._id, email: SELLER_EMAIL });
      console.log("✅ Seller user created:", SELLER_EMAIL);
    } else {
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