import nodemailer from "nodemailer";
import { otpEmailTemplate } from "./otpTemplate.js";

export const sendOTPEmail = async (to, otp) => {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS, // Gmail App Password
    },
  });

  await transporter.sendMail({
    from: `"Zeph Support" <${process.env.EMAIL_USER}>`,
    to,
    subject: "🔐 Zeph OTP Verification",
    html: otpEmailTemplate(otp), // ✅ HTML EMAIL
  });
};