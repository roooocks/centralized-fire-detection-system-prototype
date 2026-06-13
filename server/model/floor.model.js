const pool = require('../config/db.config');

const getFloors = async () => {
  try {
    const result = await pool.query(
      `SELECT id, name, order_index, image
      FROM floors
      ORDER BY order_index ASC`
    );

    return result.rows;
  } catch (error) {
    throw error;
  }
};

const createFloor = async (name) => {
  try {
    const result = await pool.query(
      `INSERT INTO floors (name, order_index)
      VALUES (
        $1,
        (SELECT COALESCE(MAX(order_index), 0) + 1 FROM floors)
      )
      RETURNING id, name, order_index, image`,
      [name]
    );

    return result.rows[0];
  } catch (error) {
    throw error;
  }
};

const updateFloorName = async (id, name) => {
  try {
    const result = await pool.query(
      `UPDATE floors
      SET name = $2
      WHERE id = $1
      RETURNING name`,
      [id, name]
    );

    return result.rows[0] || null;
  } catch (error) {
    throw error;
  }
};

const updateFloorOrders = async (orders) => {
  try {
    const values = [];
    const valuePlaceholders = orders.map(({ id, order_index }, index) => {
      const valueIndex = index * 2;
      values.push(id, order_index);

      return `($${valueIndex + 1}::int, $${valueIndex + 2}::int)`;
    });

    // bulk update
    // 좀더 나은 방식은 batch update이니 알아는 두자
    const result = await pool.query(
      `UPDATE floors AS f
      SET order_index = v.order_index
      FROM (VALUES ${valuePlaceholders.join(', ')}) AS v(id, order_index)
      WHERE f.id = v.id`,
      values
    );

    return result.rowCount;
  } catch (error) {
    throw error;
  }
};

const updateFloorImagePath = async (id, imagePath) => {
  try {
    const result = await pool.query(
      `UPDATE floors
      SET image = $2
      WHERE id = $1
      RETURNING image`,
      [id, imagePath]
    );

    return result.rows[0] || null;
  } catch (error) {
    throw error;
  }
};

const deleteFloorById = async (id) => {
  try {
    const result = await pool.query(
      `DELETE FROM floors
      WHERE id = $1
      RETURNING id`,
      [id]
    );

    return result.rows[0] || null;
  } catch (error) {
    throw error;
  }
};

module.exports = {
  getFloors,
  createFloor,
  updateFloorName,
  updateFloorOrders,
  updateFloorImagePath,
  deleteFloorById,
};
