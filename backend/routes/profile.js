// backend/routes/profile.js
import express from "express";
import Profile from "../models/Profile.js";
import cloudinary from "../config/cloudinary.js";
import { upload } from "../middleware/upload.js";

const router = express.Router();

// GET /api/profile/:userId
router.get("/:userId", async (req, res) => {
  try {
    const profile = await Profile.findOne({ userId: req.params.userId }).lean();

    if (!profile) {
      return res.status(404).json({ error: "Profile not found" });
    }

    res.json(profile);
  } catch (err) {
    console.error("Error fetching profile:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// PUT /api/profile/:userId
router.put("/:userId", async (req, res) => {
  try {
    const updates = req.body;

    const updatedProfile = await Profile.findOneAndUpdate(
      { userId: req.params.userId },
      updates,
      { new: true, upsert: true, setDefaultsOnInsert: true }
    ).lean();

    if (!updatedProfile) {
      return res.status(404).json({ error: "Profile not found" });
    }

    res.json(updatedProfile);
  } catch (err) {
    console.error("Error updating profile:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// POST /api/profile/:userId/avatar
router.post(
  "/:userId/avatar",
  upload.single("avatar"),
  async (req, res) => {
    try {
      console.log("Avatar route hit: userId =", req.params.userId);
      console.log("File info:", req.file);

      if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
      }

      const publicId = `avatars/${req.params.userId}`;

      // 🔥 1) Purono image delete (jodi thake)
      await cloudinary.uploader.destroy(publicId);

      // 🔥 2) Notun image upload, same public_id diye
      const result = await cloudinary.uploader.upload(req.file.path, {
        folder: "avatars",
        public_id: req.params.userId, // avatars/<userId>
        overwrite: true,
        invalidate: true,
      });

      console.log("Cloudinary URL:", result.secure_url);

      // 3) DB te URL update
      const updatedProfile = await Profile.findOneAndUpdate(
        { userId: req.params.userId },
        { avatar_url: result.secure_url },
        { new: true, upsert: true, setDefaultsOnInsert: true }
      ).lean();

      if (!updatedProfile) {
        return res.status(404).json({ error: "Profile not found" });
      }

      res.json({ avatar_url: updatedProfile.avatar_url });
    } catch (err) {
      console.error("Error uploading avatar:", err);
      res.status(500).json({ error: "Avatar upload failed" });
    }
  }
);

export default router;