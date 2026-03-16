const crypto = require('crypto');
const { User } = require('../models/user.model');
const { generateTokens, verifyRefresh } = require('../utils/jwt.utils');
const { sendOTP, sendPasswordReset } = require('../services/email.service');

// ─── Helpers ─────────────────────────────────────────────────────────────────
const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();
const OTP_TTL_MS  = 10 * 60 * 1000; // 10 minutes

// ─── REGISTER ────────────────────────────────────────────────────────────────
exports.register = async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password)
    return res.status(400).json({ success: false, message: 'All fields required' });

  const exists = await User.findOne({ where: { email } });
  if (exists)
    return res.status(409).json({ success: false, message: 'Email already registered' });

  const otp = generateOTP();
  const user = await User.create({
    name, email, password,
    otp,
    otpExpiry: new Date(Date.now() + OTP_TTL_MS),
  });

  await sendOTP(email, otp);
  return res.status(201).json({ success: true, message: 'Registered! Check your email for OTP.', userId: user.id });
};

// ─── VERIFY OTP ──────────────────────────────────────────────────────────────
exports.verifyOTP = async (req, res) => {
  const { userId, otp } = req.body;
  const user = await User.findByPk(userId);
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });

  if (user.otp !== otp || new Date() > user.otpExpiry)
    return res.status(400).json({ success: false, message: 'Invalid or expired OTP' });

  await user.update({ isVerified: true, otp: null, otpExpiry: null });
  return res.json({ success: true, message: 'Email verified successfully' });
};

// ─── RESEND OTP ───────────────────────────────────────────────────────────────
exports.resendOTP = async (req, res) => {
  const { userId } = req.body;
  const user = await User.findByPk(userId);
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });
  if (user.isVerified) return res.status(400).json({ success: false, message: 'Already verified' });

  const otp = generateOTP();
  await user.update({ otp, otpExpiry: new Date(Date.now() + OTP_TTL_MS) });
  await sendOTP(user.email, otp);
  return res.json({ success: true, message: 'OTP resent' });
};

// ─── LOGIN ────────────────────────────────────────────────────────────────────
exports.login = async (req, res) => {
  const { email, password, rememberMe = false } = req.body;
  const user = await User.findOne({ where: { email } });
  if (!user || !(await user.comparePassword(password)))
    return res.status(401).json({ success: false, message: 'Invalid credentials' });

  if (!user.isVerified)
    return res.status(403).json({ success: false, message: 'Email not verified', userId: user.id });

  const { accessToken, refreshToken } = generateTokens({ id: user.id, email: user.email }, rememberMe);

  if (rememberMe) await user.update({ rememberToken: refreshToken });

  return res.json({
    success: true,
    accessToken,
    refreshToken,
    user: { id: user.id, name: user.name, email: user.email },
  });
};

// ─── REFRESH TOKEN ────────────────────────────────────────────────────────────
exports.refresh = async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) return res.status(400).json({ success: false, message: 'Refresh token required' });
  try {
    const decoded = verifyRefresh(refreshToken);
    const { accessToken, refreshToken: newRefresh } = generateTokens({ id: decoded.id, email: decoded.email });
    return res.json({ success: true, accessToken, refreshToken: newRefresh });
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid refresh token' });
  }
};

// ─── FORGOT PASSWORD ──────────────────────────────────────────────────────────
exports.forgotPassword = async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ where: { email } });
  if (!user) return res.json({ success: true, message: 'If that email exists, a reset link was sent.' });

  const token = crypto.randomBytes(32).toString('hex');
  await user.update({ resetToken: token, resetExpiry: new Date(Date.now() + 60 * 60 * 1000) });

  const link = `${process.env.FRONTEND_URL}/auth/reset-password?token=${token}`;
  await sendPasswordReset(email, link);
  return res.json({ success: true, message: 'If that email exists, a reset link was sent.' });
};

// ─── RESET PASSWORD ───────────────────────────────────────────────────────────
exports.resetPassword = async (req, res) => {
  const { token, newPassword } = req.body;
  const user = await User.findOne({ where: { resetToken: token } });
  if (!user || new Date() > user.resetExpiry)
    return res.status(400).json({ success: false, message: 'Invalid or expired reset link' });

  await user.update({ password: newPassword, resetToken: null, resetExpiry: null });
  return res.json({ success: true, message: 'Password updated successfully' });
};

// ─── CHANGE PASSWORD ──────────────────────────────────────────────────────────
exports.changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!(await req.user.comparePassword(currentPassword)))
    return res.status(401).json({ success: false, message: 'Current password is incorrect' });

  await req.user.update({ password: newPassword });
  return res.json({ success: true, message: 'Password changed successfully' });
};

// ─── OAUTH CALLBACK ───────────────────────────────────────────────────────────
exports.oauthCallback = async (req, res) => {
  const user = req.user;
  const { accessToken, refreshToken } = generateTokens({ id: user.id, email: user.email });
  const scheme = process.env.APP_SCHEME || 'hotelbooking';
  return res.redirect(
    `${scheme}://auth?accessToken=${accessToken}&refreshToken=${refreshToken}&userId=${user.id}`
  );
};

// ─── GET ME ───────────────────────────────────────────────────────────────────
exports.getMe = async (req, res) => {
  const { id, name, email, phone, isVerified, authProvider } = req.user;
  return res.json({ success: true, user: { id, name, email, phone, isVerified, authProvider } });
};

// ─── UPDATE PROFILE ───────────────────────────────────────────────────────────
// PUT /api/auth/profile
// Header: Authorization: Bearer <accessToken>
// Body: { name, phone }
exports.updateProfile = async (req, res) => {
  const { name, phone } = req.body;

  if (!name || name.trim().length < 2)
    return res.status(400).json({ success: false, message: 'Name must be at least 2 characters' });

  await req.user.update({
    name: name.trim(),
    phone: phone ? phone.trim() : null,
  });

  return res.json({
    success: true,
    message: 'Profile updated successfully',
    user: {
      id:    req.user.id,
      name:  req.user.name,
      email: req.user.email,
      phone: req.user.phone,
    },
  });
};