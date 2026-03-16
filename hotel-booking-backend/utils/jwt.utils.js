const jwt = require('jsonwebtoken');

const ACCESS_SECRET  = process.env.JWT_ACCESS_SECRET  || 'access_secret_change_me';
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'refresh_secret_change_me';

/**
 * Generate short-lived access token + optional long-lived refresh token.
 * @param {object} payload   - { id, email }
 * @param {boolean} remember - if true, refresh token lives 30d instead of 7d
 */
const generateTokens = (payload, remember = false) => {
  const accessToken = jwt.sign(payload, ACCESS_SECRET, { expiresIn: '15m' });
  const refreshToken = jwt.sign(payload, REFRESH_SECRET, {
    expiresIn: remember ? '30d' : '7d',
  });
  return { accessToken, refreshToken };
};

const verifyAccess  = (token) => jwt.verify(token, ACCESS_SECRET);
const verifyRefresh = (token) => jwt.verify(token, REFRESH_SECRET);

module.exports = { generateTokens, verifyAccess, verifyRefresh };
