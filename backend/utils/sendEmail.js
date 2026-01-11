// utils/sendEmail.js
import dotenv from 'dotenv';
dotenv.config(); // ✅ এটা যোগ করুন

import sgMail from '@sendgrid/mail';
import { otpEmailTemplate } from "./otpTemplate.js";

// Debug করার জন্য
console.log('📧 SendEmail module loaded');
console.log('🔑 API Key exists:', !!process.env.SENDGRID_API_KEY);
console.log('🔑 API Key length:', process.env.SENDGRID_API_KEY?.length);
console.log('📮 From Email:', process.env.SENDGRID_FROM_EMAIL);

if (!process.env.SENDGRID_API_KEY) {
  console.error('❌ SENDGRID_API_KEY not found in environment!');
  throw new Error('SENDGRID_API_KEY is required');
}

sgMail.setApiKey(process.env.SENDGRID_API_KEY);

export const sendOTPEmail = async (to, otp) => {
  try {
    console.log('📤 Attempting to send OTP to:', to);
    
    const msg = {
      to: to,
      from: {
        email: process.env.SENDGRID_FROM_EMAIL || 'loltololl222@gmail.com',
        name: 'Zeph Support'
      },
      subject: 'Zeph OTP Verification',
      html: otpEmailTemplate(otp),
    };

    const result = await sgMail.send(msg);
    console.log('✅ OTP email sent successfully to:', to);
    return result;
  } catch (error) {
    console.error('❌ SendGrid error:', error.response?.body || error);
    throw new Error('Failed to send OTP email');
  }
};