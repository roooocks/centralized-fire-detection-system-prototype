const jwt = require('jsonwebtoken');

const { verifyToken } = require('./jwt');

const getCookieValue = (cookieHeader, name) => {
  if (!cookieHeader) {
    return null;
  }

  const cookies = cookieHeader.split(';');

  for (const cookie of cookies) {
    const [cookieName, ...cookieValueParts] = cookie.trim().split('=');

    if (cookieName === name) {
      return decodeURIComponent(cookieValueParts.join('='));
    }
  }

  return null;
};

const authenticateToken = async (req, res, next) => {
  try {
    const token = getCookieValue(req.headers.cookie, 'accessToken');

    if (!token) {
      return res.status(401).json({ message: 'Access token cookie is required' });
    }

    const decoded = verifyToken(token);
    req.user = decoded;

    next();
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      return res.status(401).json({ message: 'Token has expired' });
    }

    if (error instanceof jwt.JsonWebTokenError) {
      return res.status(401).json({ message: 'Invalid token' });
    }

    return next(error);
  }
};

module.exports = {
  authenticateToken,
};
