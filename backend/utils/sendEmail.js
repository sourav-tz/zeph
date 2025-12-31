import nodemailer from "nodemailer";
import { otpEmailTemplate } from "./otpTemplate.js";

export const sendOTPEmail = async (to, otp) => {
  const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 587,
    secure: false, // TLS
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS.replace(/\s/g, ""), // 🔥 VERY IMPORTANT
    },

    // 🔥 These 3 lines fix Render timeout
    connectionTimeout: 20_000,
    greetingTimeout: 20_000,
    socketTimeout: 20_000,

    tls: {
      rejectUnauthorized: false,
    },
  });

  // 🔥 Render needs this handshake
  await transporter.verify();

  await transporter.sendMail({
    from: `"Zeph Support" <${process.env.EMAIL_USER}>`,
    to,
    subject: "Zeph OTP Verification",
    html: otpEmailTemplate(otp),
  });
};