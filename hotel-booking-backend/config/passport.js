const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const { User } = require('../models/user.model');
const { generateTokens } = require('../utils/jwt.utils');

// ─── Google Strategy ─────────────────────────────────────────────────────────
passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: `${process.env.API_BASE_URL}/api/auth/google/callback`,
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        let user = await User.findOne({ where: { googleId: profile.id } });
        if (!user) {
          user = await User.findOne({ where: { email: profile.emails[0].value } });
          if (user) {
            await user.update({ googleId: profile.id, isVerified: true });
          } else {
            user = await User.create({
              name: profile.displayName,
              email: profile.emails[0].value,
              googleId: profile.id,
              isVerified: true,
              authProvider: 'google',
            });
          }
        }
        return done(null, user);
      } catch (err) {
        return done(err, null);
      }
    }
  )
);

// Note: Apple and Facebook strategies follow the same pattern.
// For Apple: use passport-apple (requires Apple Developer Account keys).
// For Facebook: use passport-facebook with APP_ID/APP_SECRET.
