const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host:   process.env.SMTP_HOST   || 'smtp.gmail.com',
  port:   process.env.SMTP_PORT   || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const sendOTP = async (to, otp) => {
  await transporter.sendMail({
    from: `"Hotel Booking" <${process.env.SMTP_USER}>`,
    to,
    subject: 'Your OTP Verification Code',
    html: `
      <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto">
        <h2>Email Verification</h2>
        <p>Your one-time password is:</p>
        <h1 style="letter-spacing:8px;color:#2563eb">${otp}</h1>
        <p>This code expires in <strong>10 minutes</strong>.</p>
        <p>If you didn't request this, ignore this email.</p>
      </div>`,
  });
};

const sendPasswordReset = async (to, resetLink) => {
  await transporter.sendMail({
    from: `"Hotel Booking" <${process.env.SMTP_USER}>`,
    to,
    subject: 'Reset Your Password',
    html: `
      <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto">
        <h2>Password Reset</h2>
        <p>Click below to reset your password. Link expires in 1 hour.</p>
        <a href="${resetLink}" style="background:#2563eb;color:#fff;padding:12px 24px;border-radius:6px;text-decoration:none;display:inline-block">
          Reset Password
        </a>
        <p>If you didn't request this, ignore this email.</p>
      </div>`,
  });
};

module.exports = { sendOTP, sendPasswordReset };
