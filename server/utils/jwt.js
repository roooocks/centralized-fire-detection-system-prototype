const jwt = require('jsonwebtoken');
const { auth } = require('../config/dotenv.config');

exports.signToken = (payload) => {
  return jwt.sign(payload, auth.jwtSecret, {
    expiresIn: auth.jwtExpiresIn,
  });
};

exports.verifyToken = (token) => {
  return jwt.verify(token, auth.jwtSecret);
};