const crypto = require('crypto');
const { User } = require('../models/user.model');
const { generateTokens, verifyRefresh } = require('../utils/jwt.utils');
const { sendOTP, sendPasswordReset } = require('../services/email.service');

// ─── Helpers ─────────────────────────────────────────────────────────────────
const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();
const OTP_TTL_MS  = 10 * 60 * 1000; // 10 minutes

// ─── REGISTER ────────────────────────────────────────────────────────────────
// POST /api/auth/register
// Body: { name, email, password }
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
// POST /api/auth/verify-otp
// Body: { userId, otp }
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
// POST /api/auth/resend-otp
// Body: { userId }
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
// POST /api/auth/login
// Body: { email, password, rememberMe? }
exports.login = async (req, res) => {
  const { email, password, rememberMe = false } = req.body;
  const user = await User.findOne({ where: { email } });
  if (!user || !(await user.comparePassword(password)))
    return res.status(401).json({ success: false, message: 'Invalid credentials' });

  if (!user.isVerified)
    return res.status(403).json({ success: false, message: 'Email not verified', userId: user.id });

  const { accessToken, refreshToken } = generateTokens({ id: user.id, email: user.email }, rememberMe);

  // Optionally persist refreshToken for "remember me"
  if (rememberMe) await user.update({ rememberToken: refreshToken });

  return res.json({
    success: true,
    accessToken,
    refreshToken,
    user: { id: user.id, name: user.name, email: user.email },
  });
};

// ─── REFRESH TOKEN ────────────────────────────────────────────────────────────
// POST /api/auth/refresh
// Body: { refreshToken }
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
// POST /api/auth/forgot-password
// Body: { email }
exports.forgotPassword = async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ where: { email } });
  // Always return 200 to avoid email enumeration
  if (!user) return res.json({ success: true, message: 'If that email exists, a reset link was sent.' });

  const token = crypto.randomBytes(32).toString('hex');
  await user.update({ resetToken: token, resetExpiry: new Date(Date.now() + 60 * 60 * 1000) });

  const link = `${process.env.FRONTEND_URL}/auth/reset-password?token=${token}`;
  await sendPasswordReset(email, link);
  return res.json({ success: true, message: 'If that email exists, a reset link was sent.' });
};

// ─── RESET PASSWORD ───────────────────────────────────────────────────────────
// POST /api/auth/reset-password
// Body: { token, newPassword }
exports.resetPassword = async (req, res) => {
  const { token, newPassword } = req.body;
  const user = await User.findOne({ where: { resetToken: token } });
  if (!user || new Date() > user.resetExpiry)
    return res.status(400).json({ success: false, message: 'Invalid or expired reset link' });

  await user.update({ password: newPassword, resetToken: null, resetExpiry: null });
  return res.json({ success: true, message: 'Password updated successfully' });
};

// ─── CHANGE PASSWORD (Authenticated) ─────────────────────────────────────────
// POST /api/auth/change-password
// Body: { currentPassword, newPassword }
// Header: Authorization: Bearer <accessToken>
exports.changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!(await req.user.comparePassword(currentPassword)))
    return res.status(401).json({ success: false, message: 'Current password is incorrect' });

  await req.user.update({ password: newPassword });
  return res.json({ success: true, message: 'Password changed successfully' });
};

// ─── OAUTH CALLBACK (Google / Apple / Facebook) ───────────────────────────────
// Called by passport after OAuth success
exports.oauthCallback = async (req, res) => {
  const user = req.user; // set by passport
  const { accessToken, refreshToken } = generateTokens({ id: user.id, email: user.email });

  // Deep-link back to React Native with tokens
  // Using a custom URL scheme: hotelbooking://auth?accessToken=...
  const scheme = process.env.APP_SCHEME || 'hotelbooking';
  return res.redirect(
    `${scheme}://auth?accessToken=${accessToken}&refreshToken=${refreshToken}&userId=${user.id}`
  );
};

// ─── GET ME ───────────────────────────────────────────────────────────────────
// GET /api/auth/me
// Header: Authorization: Bearer <accessToken>
exports.getMe = async (req, res) => {
  const { id, name, email, isVerified, authProvider } = req.user;
  return res.json({ success: true, user: { id, name, email, isVerified, authProvider } });
};
