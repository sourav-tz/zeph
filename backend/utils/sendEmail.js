// utils/sendEmail.js
import sgMail from '@sendgrid/mail';
import { otpEmailTemplate } from "./otpTemplate.js";

sgMail.setApiKey(process.env.SENDGRID_API_KEY);

export const sendOTPEmail = async (to, otp) => {
  try {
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
    console.log('✅ OTP email sent via SendGrid to:', to);
    return result;
  } catch (error) {
    console.error('❌ SendGrid error:', error.response?.body || error);
    throw new Error('Failed to send OTP email');
  }
};