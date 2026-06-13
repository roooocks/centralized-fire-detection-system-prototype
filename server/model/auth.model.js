const pool = require('../config/db.config');

const findUserByUserId = async (userId) => {
  try {
    const result = await pool.query(
      `SELECT id, user_id, password_hash
      FROM app_user
      WHERE user_id = $1
      LIMIT 1`,
      [userId]
    );

    return result.rows[0] || null;
  } catch (error) {
    throw error;
  }
};

module.exports = {
  findUserByUserId,
};
