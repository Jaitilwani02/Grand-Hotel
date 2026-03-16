const express = require('express');
const passport = require('passport');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const ctrl = require('../controllers/auth.controller');
const { authenticate } = require('../middleware/auth.middleware');

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 10, message: 'Too many attempts, try again later' });

// ─── Local Auth ───────────────────────────────────────────────────────────────
router.post('/register',        authLimiter, ctrl.register);
router.post('/verify-otp',      authLimiter, ctrl.verifyOTP);
router.post('/resend-otp',      authLimiter, ctrl.resendOTP);
router.post('/login',           authLimiter, ctrl.login);
router.post('/refresh',                      ctrl.refresh);
router.post('/forgot-password', authLimiter, ctrl.forgotPassword);
router.post('/reset-password',  authLimiter, ctrl.resetPassword);
router.post('/change-password', authenticate, ctrl.changePassword);
router.get('/me',               authenticate, ctrl.getMe);

// ─── Profile ──────────────────────────────────────────────────────────────────
router.put('/profile',          authenticate, ctrl.updateProfile);

// ─── Google OAuth ─────────────────────────────────────────────────────────────
router.get('/google',
  passport.authenticate('google', { scope: ['profile', 'email'], session: false })
);
router.get('/google/callback',
  passport.authenticate('google', { session: false, failureRedirect: '/api/auth/oauth-fail' }),
  ctrl.oauthCallback
);

router.get('/oauth-fail', (req, res) => {
  const scheme = process.env.APP_SCHEME || 'hotelbooking';
  res.redirect(`${scheme}://auth?error=oauth_failed`);
});

module.exports = router;