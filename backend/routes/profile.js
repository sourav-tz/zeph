import express from "express";
import Profile from "../models/Profile.js";
import User from "../models/User.js";
import cloudinary from "../config/cloudinary.js";
import multer from "multer";
import { CloudinaryStorage } from "multer-storage-cloudinary";

const router = express.Router();

/* ===============================
   CLOUDINARY + MULTER STORAGE
================================ */
const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "avatars",
    allowed_formats: ["jpg", "jpeg", "png", "webp"],
    transformation: [{ width: 400, height: 400, crop: "fill" }],
    public_id: (req) => req.params.userId,
    overwrite: true,
    invalidate: true,
  },
});

const upload = multer({ storage });

/* =================================================
   GET PROFILE (GOOGLE LOGIN FIXED)
   GET /api/profile/:userId
================================================== */
router.get("/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    // Fetch profile + auth user
    const [profile, user] = await Promise.all([
      Profile.findOne({ userId }).lean(),
      User.findById(userId).lean(),
    ]);

    if (!profile || !user) {
      return res.status(404).json({ error: "Profile not found" });
    }

    /* 🔐 STRICT CHECK - Google user = NO password option */
    const isGoogleUser = user.googleId ? true : false;
    const hasPassword = isGoogleUser ? false : true;

    console.log("🔐 GET Profile Auth Check:", {
      userId: user._id,
      email: user.email,
      hasGoogleId: !!user.googleId,
      hasPasswordField: !!user.password,
      isGoogleUser,
      hasPassword,
    });

    return res.json({
      ...profile,
      email: user.email,
      hasPassword,  // 🔥 Frontend will use THIS ONLY
    });
  } catch (err) {
    console.error("❌ Fetch profile error:", err);
    return res.status(500).json({ error: "Server error" });
  }
});

/* =================================================
   UPDATE PROFILE (TEXT DATA)
   PUT /api/profile/:userId
================================================== */
router.put("/:userId", async (req, res) => {
  try {
    const updatedProfile = await Profile.findOneAndUpdate(
      { userId: req.params.userId },
      req.body,
      {
        new: true,
        upsert: true,
        setDefaultsOnInsert: true,
      }
    ).lean();

    return res.json(updatedProfile);
  } catch (err) {
    console.error("❌ Update profile error:", err);
    return res.status(500).json({ error: "Server error" });
  }
});

/* =================================================
   UPLOAD / UPDATE AVATAR
   POST /api/profile/:userId/avatar
================================================== */
router.post(
  "/:userId/avatar",
  upload.single("avatar"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
      }

      const avatarUrl = req.file.path;

      const updatedProfile = await Profile.findOneAndUpdate(
        { userId: req.params.userId },
        { avatar_url: avatarUrl },
        {
          new: true,
          upsert: true,
          setDefaultsOnInsert: true,
        }
      ).lean();

      return res.json({
        avatar_url: updatedProfile.avatar_url,
      });
    } catch (err) {
      console.error("❌ Avatar upload error:", err);
      return res.status(500).json({ error: "Avatar upload failed" });
    }
  }
);

export default router;