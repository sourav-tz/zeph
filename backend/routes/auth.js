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

/* ================= SIGNUP (Direct - No OTP) ================= */

router.post("/signup", async (req, res) => {
  console.log("🔥 SIGNUP ROUTE HIT");

  try {
    const { fullName, email, password } = req.body;

    if (!fullName || !email || !password) {
      return res.status(400).json({ error: "All fields are required" });
    }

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
      fullName,
      email,
      password: hashed,
      role: "buyer",
      isVerified: true, // Direct signup - no OTP verification needed
    });

    await Profile.create({ userId: user._id, email, full_name: fullName }); // ✅ Changed to full_name

    return res.json({ success: true, message: "Account created successfully" });
  } catch (err) {
    console.error("Signup error:", err);
    return res.status(500).json({ error: "Signup failed" });
  }
});

/* ================= LOGIN - SEND OTP ================= */

router.post("/send-otp", async (req, res) => {
  console.log("🔥 LOGIN SEND OTP ROUTE HIT");

  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ error: "User not found" });
    }

    // Auto-verify old users who don't have isVerified field
    if (user.isVerified === undefined || user.isVerified === null) {
      user.isVerified = true;
      await user.save();
    }

    // Check if Google user
    if (user.googleId && !user.password) {
      return res.status(400).json({
        error: "Please use Google Sign-In for this account",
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

/* ================= LOGIN - VERIFY OTP ================= */

router.post("/verify-otp-login", async (req, res) => {
  console.log("🔥 LOGIN VERIFY OTP ROUTE HIT");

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

/* ================= FORGOT PASSWORD - SEND OTP ================= */

router.post("/forgot-password-send-otp", async (req, res) => {
  console.log("🔥 FORGOT PASSWORD SEND OTP ROUTE HIT");

  try {
    const { email } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ error: "User not found" });
    }

    // Block Google users
    if (user.googleId && !user.password) {
      return res.status(400).json({
        error: "Google users cannot change password",
      });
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
    console.error("Forgot password send OTP error:", err);
    return res.status(500).json({ error: "Failed to send OTP" });
  }
});

/* ================= FORGOT PASSWORD - VERIFY OTP ================= */

router.post("/forgot-password-verify-otp", async (req, res) => {
  console.log("🔥 FORGOT PASSWORD VERIFY OTP ROUTE HIT");

  try {
    const { email, otp } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ error: "User not found" });
    }

    if (!user.otp || user.otp !== otp) {
      return res.status(400).json({ error: "Invalid OTP" });
    }

    if (user.otpExpiry < new Date()) {
      return res.status(400).json({ error: "OTP expired" });
    }

    // Don't clear OTP yet - need it for password reset
    return res.json({
      success: true,
      message: "OTP verified",
    });
  } catch (err) {
    console.error("Forgot password verify OTP error:", err);
    return res.status(500).json({ error: "Verification failed" });
  }
});

/* ================= RESET PASSWORD ================= */

router.post("/reset-password", async (req, res) => {
  console.log("🔥 RESET PASSWORD ROUTE HIT");

  try {
    const { email, newPassword } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ error: "User not found" });
    }

    if (!isStrongPassword(newPassword)) {
      return res.status(400).json({
        error:
          "Password must include uppercase, lowercase, number & special character",
      });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    user.otp = null;
    user.otpExpiry = null;
    await user.save();

    return res.json({
      success: true,
      message: "Password changed successfully",
    });
  } catch (err) {
    console.error("Reset password error:", err);
    return res.status(500).json({ error: "Password reset failed" });
  }
});

/* ================= GOOGLE LOGIN ================= */

router.get(
  "/google",
  passport.authenticate("google", {
    scope: ["email", "profile"],
    prompt: "select_account",
    session: false,
  })
);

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

/* ================= CHANGE PASSWORD (Authenticated) ================= */

router.post("/change-password", async (req, res) => {
  try {
    const { email, oldPassword, newPassword } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: "User not found" });

    // Block Google users
    if (user.googleId && !user.password) {
      return res.status(403).json({
        error: "Google users cannot change password",
      });
    }

    if (!isStrongPassword(newPassword)) {
      return res.status(400).json({
        error:
          "Password must include uppercase, lowercase, number & special character",
      });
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
        isVerified: true,
      });
      await Profile.create({
        userId: user._id,
        email: SELLER_EMAIL,
        full_name: "Zeph Support", // ✅ Changed to full_name
      });
    } else {
      user.role = "seller";
      user.password = hashed;
      user.isVerified = true;
      await user.save();
    }

    console.log("✅ Seller ensured:", SELLER_EMAIL);
  } catch (err) {
    console.error("❌ ensureSellerUser error:", err);
  }
};

export default router;