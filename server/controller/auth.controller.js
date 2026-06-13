const authService = require('../service/auth.service');

const ACCESS_TOKEN_COOKIE_NAME = 'accessToken';

const accessTokenCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/',
};

const login = async (req, res, next) => {
  try {
    const result = await authService.login(req.body);

    res.cookie(ACCESS_TOKEN_COOKIE_NAME, result.accessToken, accessTokenCookieOptions);
    res.status(200).json({
      user: result.user,
    });
  } catch (error) {
    next(error);
  }
};

const logout = async (req, res, next) => {
  try {
    res.clearCookie(ACCESS_TOKEN_COOKIE_NAME, accessTokenCookieOptions);
    res.status(200).json({ message: 'Logged out successfully' });
  } catch (error) {
    next(error);
  }
};

const me = async (req, res, next) => {
  try {
    const result = await authService.getMe(req.user);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  login,
  logout,
  me,
};
