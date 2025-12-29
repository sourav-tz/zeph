import express from "express";
import * as bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import passport from "passport";
import User from "../models/User.js";
import Profile from "../models/Profile.js";
import { sendOTPEmail } from "../utils/sendEmail.js";

const router = express.Router();

/* ================= ENV ================= */
const SELLER_EMAIL = process.env.SELLER_EMAIL || "zphspprt@gmail.com";
const SELLER_PASSWORD = process.env.SELLER_PASSWORD || "zzephSupport@27";
const JWT_SECRET = process.env.JWT_SECRET || "supersecretkey";
const JWT_EXPIRE = "7d";

const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:5173";

console.log("🔥 AUTH ROUTES FILE LOADED");

/* ================= HELPERS ================= */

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

/* ================= SIGNUP ================= */

router.post("/signup", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (email === SELLER_EMAIL) {
      return res
        .status(400)
        .json({ error: "This email is reserved for seller account." });
    }

    if (!isStrongPassword(password)) {
      return res.status(400).json({
        error:
          "Password must include uppercase, lowercase, number & special character",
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
    return res.status(500).json({ error: "Signup failed" });
  }
});

/* ================= SEND OTP ================= */

router.post("/send-otp", async (req, res) => {
  console.log("🔥 SEND OTP ROUTE HIT");

  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ error: "User not found" });
    }

    // 🔐 Check if Google user
    if (user.googleId && !user.password) {
      return res.status(400).json({ 
        error: "Please use Google Sign-In for this account" 
      });
    }

    // Password check
    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(400).json({ error: "Wrong password" });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    user.otp = otp;
    user.otpExpiry = new Date(Date.now() + 10 * 60 * 1000);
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

/* ================= VERIFY OTP + LOGIN ================= */

router.post("/verify-otp-login", async (req, res) => {
  try {
    const { email, password, otp } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: "User not found" });

    if (!user.otp || user.otp !== otp) {
      return res.status(400).json({ error: "Invalid OTP" });
    }

    if (user.otpExpiry < new Date()) {
      return res.status(400).json({ error: "OTP expired" });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(400).json({ error: "Wrong password" });
    }

    user.otp = null;
    user.otpExpiry = null;
    await user.save();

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
    console.error("OTP login error:", err);
    return res.status(500).json({ error: "Login failed" });
  }
});

/* ================= GOOGLE LOGIN ================= */

/**
 * STEP 1: Redirect to Google
 */
router.get(
  "/google",
  passport.authenticate("google", {
    scope: ["email", "profile"],
    prompt: "select_account",
    session: false,
  })
);

/**
 * STEP 2: Google callback (passport config will handle user creation)
 */
router.get(
  "/google/callback",
  passport.authenticate("google", {
    session: false,
    failureRedirect: `${FRONTEND_URL}/login?error=google`,
  }),
  (req, res) => {
    const user = req.user;

    console.log("✅ Google login successful:", {
      userId: user._id,
      email: user.email,
      hasGoogleId: !!user.googleId,
    });

    const token = jwt.sign(
      { userId: user._id, role: user.role },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRE }
    );

    res.redirect(`${FRONTEND_URL}/google-success?token=${token}`);
  }
);

/* ================= CHANGE PASSWORD ================= */

router.post("/change-password", async (req, res) => {
  try {
    const { email, oldPassword, newPassword } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: "User not found" });

    // 🔥 Block Google users
    if (user.googleId && !user.password) {
      return res.status(403).json({ 
        error: "Google users cannot change password" 
      });
    }

    if (!isStrongPassword(newPassword)) {
      return res.status(400).json({ error: "Weak password" });
    }

    const match = await bcrypt.compare(oldPassword, user.password);
    if (!match) {
      return res.status(400).json({ error: "Old password incorrect" });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    return res.json({ success: true });
  } catch (err) {
    console.error("Change password error:", err);
    return res.status(500).json({ error: "Change password failed" });
  }
});

/* ================= ENSURE SELLER ================= */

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
    } else {
      user.role = "seller";
      user.password = hashed;
      await user.save();
    }

    console.log("✅ Seller ensured:", SELLER_EMAIL);
  } catch (err) {
    console.error("❌ ensureSellerUser error:", err);
  }
};

export default router;