import dotenv from 'dotenv';
dotenv.config();

import sgMail from '@sendgrid/mail';

console.log('🔍 Environment Check:');
console.log('API Key exists:', !!process.env.SENDGRID_API_KEY);
console.log('API Key length:', process.env.SENDGRID_API_KEY?.length);
console.log('API Key preview:', process.env.SENDGRID_API_KEY?.substring(0, 15) + '...');
console.log('From Email:', process.env.SENDGRID_FROM_EMAIL);
console.log('---');

sgMail.setApiKey(process.env.SENDGRID_API_KEY);

const msg = {
  to: 'loltololl222@gmail.com', // নিজের email এ পাঠান test করার জন্য
  from: {
    email: process.env.SENDGRID_FROM_EMAIL || 'loltololl222@gmail.com',
    name: 'Test'
  },
  subject: 'Test Email',
  text: 'Testing SendGrid API',
  html: '<strong>Testing SendGrid API</strong>',
};

console.log('📧 Attempting to send test email...');

sgMail.send(msg)
  .then((response) => {
    console.log('✅ Success!');
    console.log('Status Code:', response[0].statusCode);
  })
  .catch((error) => {
    console.error('❌ Error:', error.response?.body || error.message);
  });