import express from "express";
import { runChatbot } from "../utils/runChatbot.js";

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    console.log("CHAT REQ:", req.body);

    const { message } = req.body;
    if (!message) {
      return res.status(400).json({ error: "Message required" });
    }

    const result = await runChatbot(message);

    console.log("CHATBOT RESULT:", result);

    res.json(result);
  } catch (err) {
    console.error("CHATBOT ERROR:", err);
    res.status(500).json({ error: "Chatbot failed" });
  }
});

export default router;