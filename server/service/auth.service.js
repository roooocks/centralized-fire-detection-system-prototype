const authModel = require('../model/auth.model');
const { comparePassword } = require('../utils/bcrypt');
const { signToken } = require('../utils/jwt');
const { validateLoginInput } = require('../utils/validation.utils');

const login = async (loginData) => {
  try {
    validateLoginInput(loginData);

    const { id, password } = loginData;
    const user = await authModel.findUserByUserId(id.trim());

    if (!user) {
      const error = new Error('Invalid id or password');
      error.status = 401;
      throw error;
    }

    const isPasswordMatched = await comparePassword(password, user.password_hash);

    if (!isPasswordMatched) {
      const error = new Error('Invalid id or password');
      error.status = 401;
      throw error;
    }

    const accessToken = signToken({
      id: user.id,
      userId: user.user_id,
    });

    return {
      accessToken,
      user: {
        id: user.id,
        userId: user.user_id,
      },
    };
  } catch (error) {
    throw error;
  }
};

const getMe = async (authUser) => {
  try {
    if (!authUser) {
      const error = new Error('Authentication is required');
      error.status = 401;
      throw error;
    }

    return {
      user: {
        id: authUser.id,
        userId: authUser.userId,
      },
    };
  } catch (error) {
    throw error;
  }
};

module.exports = {
  login,
  getMe,
};
