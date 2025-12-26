import express from "express";
import { runPrediction } from "../utils/runPython.js";

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    console.log("REQ BODY:", req.body); // 🔍 DEBUG

    const { item, month } = req.body;

    // ✅ basic validation
    if (!item || !month) {
      return res.status(400).json({ error: "Missing item or month" });
    }

    // ❌ year আর পাঠানো লাগবে না
    const result = await runPrediction({
      item,
      month: Number(month),
    });

    console.log("PREDICT RESULT:", result); // 🔍 DEBUG

    res.json(result);
  } catch (err) {
    console.error("Prediction error:", err);
    res.status(500).json({ error: "Prediction failed" });
  }
});

export default router;