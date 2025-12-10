// routes/chatbot.js
import express from "express";

const router = express.Router();

const normalize = (text = "") => text.toLowerCase().trim();

router.post("/", async (req, res) => {
  const { message } = req.body || {};

  if (!message || !message.trim()) {
    return res.json({ reply: "Please type something first 🙂" });
  }

  const msg = normalize(message);

  let reply = "I’m still a simple Zeph bot 🤖. I can answer basic questions only.";

  // ===== RULE BASED RESPONSES =====
  if (msg.includes("hello") || msg.includes("hi") || msg.includes("hey")) {
    reply = "Hello! I'm Zeph Bot 🌿. How can I help you today?";
  } else if (msg.includes("what") && msg.includes("zeph")) {
    reply = "Zeph is an online marketplace for fresh farm products delivered directly from local farmers 🌾.";
  } else if (msg.includes("open") && msg.includes("time")) {
    reply = "Zeph is available from 8 AM to 9 PM daily ⏰.";
  } else if (msg.includes("delivery")) {
    reply = "Delivery usually takes 2–4 hours 🚚.";
  } else if (msg.includes("price") || msg.includes("cost")) {
    reply = "Please check the price on the Products page. You can go there by clicking 'Start Shopping' 💰.";
  } else if (msg.includes("location") || msg.includes("where")) {
    reply = "Currently Zeph is set to Saitama, Japan (demo mode). Real location selection feature coming soon 🗺️.";
  } else if (msg.includes("help")) {
    reply = "You can ask me about: delivery, opening time, location, price, what Zeph does, etc. 😊";
  }

  // fallback response
  if (reply === "I’m still a simple Zeph bot 🤖. I can answer basic questions only.") {
    reply = reply + `\n\nYou said: “${message}”`;
  }

  return res.json({ reply });
});

export default router;