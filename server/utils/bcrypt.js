const bcrypt = require('bcrypt');
const { auth } = require('../config/dotenv.config');

exports.hashPassword = (password) => {
  return bcrypt.hash(password, auth.bcryptSaltRounds);
};

exports.comparePassword = (password, hash) => {
  return bcrypt.compare(password, hash);
};
