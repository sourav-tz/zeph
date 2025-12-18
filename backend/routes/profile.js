import express from "express";
import Profile from "../models/Profile.js";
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
    public_id: (req) => req.params.userId, // 🔥 SAME ID = overwrite
    overwrite: true,
    invalidate: true,
  },
});

const upload = multer({ storage });

/* ===============================
   GET PROFILE
   GET /api/profile/:userId
================================ */
router.get("/:userId", async (req, res) => {
  try {
    const profile = await Profile.findOne({
      userId: req.params.userId,
    }).lean();

    if (!profile) {
      return res.status(404).json({ error: "Profile not found" });
    }

    res.json(profile);
  } catch (err) {
    console.error("Fetch profile error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

/* ===============================
   UPDATE PROFILE (TEXT DATA)
   PUT /api/profile/:userId
================================ */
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

    res.json(updatedProfile);
  } catch (err) {
    console.error("Update profile error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

/* ===============================
   UPLOAD / UPDATE AVATAR
   POST /api/profile/:userId/avatar
================================ */
router.post(
  "/:userId/avatar",
  upload.single("avatar"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
      }

      // Cloudinary URL auto generated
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

      res.json({
        avatar_url: updatedProfile.avatar_url,
      });
    } catch (err) {
      console.error("Avatar upload error:", err);
      res.status(500).json({ error: "Avatar upload failed" });
    }
  }
);

export default router;