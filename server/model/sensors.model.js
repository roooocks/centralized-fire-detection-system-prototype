const pool = require('../config/db.config');

const upsertSensor = async (sensorId, description, floor_id, gatewayId, x, y) => {
  try {
    // updated_at = CURRENT_TIMESTAMP
    const result = await pool.query(
      `INSERT INTO sensor (sensor_id, description, floor_id, gateway_id, x, y)
      VALUES ($1, $2, $3, $4, $5, $6)
      ON CONFLICT (sensor_id)
      DO UPDATE SET
        description = EXCLUDED.description,
        floor_id = EXCLUDED.floor_id,
        gateway_id = EXCLUDED.gateway_id,
        x = EXCLUDED.x,
        y = EXCLUDED.y
      RETURNING
        id,
        sensor_id,
        description,
        floor_id,
        gateway_id,
        x,
        y,
        updated_at,
        created_at`,
      [sensorId, description, floor_id, gatewayId, x, y]
    );

    return result.rows[0];
  } catch (error) {
    throw error;
  }
};

const getSensorsByFloorId = async (floorId) => {
  try {
    const result = await pool.query(
      `SELECT
        s.id,
        s.sensor_id,
        s.description,
        s.floor_id,
        f.name,
        s.x,
        s.y,
        ss.status,
        ss.temperature,
        ss.last_heartbeat
      FROM sensor s
      JOIN floors f ON f.id = s.floor_id
      LEFT JOIN sensor_status ss ON ss.sensor_id = s.sensor_id
      WHERE s.floor_id = $1
      ORDER BY s.id ASC`,
      [floorId]
    );

    return result.rows;
  } catch (error) {
    throw error;
  }
};

const deleteSensorById = async (id) => {
  try {
    const result = await pool.query(
      `DELETE FROM sensor
      WHERE id = $1
      RETURNING id`,
      [id]
    );

    return result.rows[0] || null;
  } catch (error) {
    throw error;
  }
};

const updateSensorNameById = async (id, name) => {
  try {
    // updated_at = CURRENT_TIMESTAMP
    const result = await pool.query(
      `UPDATE sensor
      SET
        description = $2
      WHERE id = $1
      RETURNING description`,
      [id, name]
    );

    return result.rows[0] || null;
  } catch (error) {
    throw error;
  }
};

const updateSensorPositionById = async (id, x, y) => {
  try {
    // updated_at = CURRENT_TIMESTAMP
    const result = await pool.query(
      `UPDATE sensor
      SET
        x = $2,
        y = $3
      WHERE id = $1
      RETURNING id, x, y`,
      [id, x, y]
    );

    return result.rows[0] || null;
  } catch (error) {
    throw error;
  }
};

const upsertSensorStatus = async (sensorId, flame, temperature, status) => {
  try {
    const result = await pool.query(
      `INSERT INTO sensor_status (sensor_id, flame, temperature, status)
      VALUES ($1, $2, $3, $4)
      ON CONFLICT (sensor_id)
      DO UPDATE SET
        flame = EXCLUDED.flame,
        temperature = EXCLUDED.temperature,
        status = EXCLUDED.status,
        last_heartbeat = CURRENT_TIMESTAMP
      RETURNING
        sensor_id,
        flame,
        temperature,
        status,
        last_heartbeat`,
      [sensorId, flame, temperature, status]
    );

    return result.rows[0];
  } catch (error) {
    throw error;
  }
};

const getSensorEventMeta = async (sensorId) => {
  try {
    const result = await pool.query(
      `SELECT
        s.sensor_id,
        COALESCE(s.description, '') AS description,
        s.gateway_id,
        f.id AS floor_id,
        f.name AS floor_name
      FROM sensor s
      JOIN floors f ON f.id = s.floor_id
      WHERE s.sensor_id = $1`,
      [sensorId]
    );

    return result.rows[0] || null;
  } catch (error) {
    throw error;
  }
};

const insertFlameEvent = async (
  sensorId,
  description,
  gatewayId,
  floor,
  flame,
  temperature,
  detectedAt
) => {
  try {
    const result = await pool.query(
      `INSERT INTO flame_event (
        sensor_id,
        description,
        gateway_id,
        floor,
        flame,
        temperature,
        detected_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING
        id,
        sensor_id,
        description,
        gateway_id,
        floor,
        flame,
        temperature,
        detected_at,
        created_at`,
      [sensorId, description, gatewayId, floor, flame, temperature, detectedAt]
    );

    return result.rows[0];
  } catch (error) {
    throw error;
  }
};

const searchSensorStatuses = async (filters) => {
  try {
    const conditions = [];
    const values = [];

    if (filters.floor_id !== undefined) {
      values.push(filters.floor_id);
      conditions.push(`s.floor_id = $${values.length}`);
    }

    if (filters.status) {
      values.push(filters.status);
      conditions.push(`ss.status = $${values.length}`);
    }

    if (filters.desc) {
      values.push(filters.desc);
      conditions.push(
        `to_tsvector('simple', COALESCE(s.description, '')) @@ to_tsquery('simple', $${values.length})`
      );
    }

    const whereClause =
      conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const result = await pool.query(
      `SELECT
        s.sensor_id,
        s.description,
        ss.temperature,
        ss.status,
        ss.last_heartbeat
      FROM sensor s
      JOIN sensor_status ss ON s.sensor_id = ss.sensor_id
      ${whereClause}
      ORDER BY s.id ASC`,
      values
    );

    return result.rows;
  } catch (error) {
    throw error;
  }
};

const searchDetectEvents = async (filters) => {
  try {
    const conditions = [];
    const values = [];

    if (filters.floor_id !== undefined) {
      values.push(filters.floor_id);
      conditions.push(`fe.floor = $${values.length}`);
    }

    if (filters.detectedAt) {
      values.push(filters.detectedAt);
      conditions.push(`fe.detected_at::date = $${values.length}::date`);

      // 만약 +- 1일을 원하면 쓰기
      // conditions.push(`
      //   detected_at >= $${values.length}::date
      //   AND detected_at < ($${values.length}::date + interval '1 day')
      // `);
    }

    if (filters.desc) {
      values.push(filters.desc);
      conditions.push(
        `to_tsvector('simple', COALESCE(fe.description, '')) @@ to_tsquery('simple', $${values.length})`
      );
    }

    const result = await pool.query(
      `SELECT
        fe.sensor_id,
        fe.description,
        f.name as floor,
        fe.flame,
        fe.temperature,
        fe.detected_at
      FROM flame_event fe
      LEFT JOIN floors f ON f.name = fe.floor
      WHERE ${conditions.join(' AND ')}
      ORDER BY fe.detected_at DESC`,
      values
    );

    return result.rows;
  } catch (error) {
    throw error;
  }
};

module.exports = {
  upsertSensor,
  getSensorsByFloorId,
  deleteSensorById,
  updateSensorNameById,
  updateSensorPositionById,
  upsertSensorStatus,
  getSensorEventMeta,
  insertFlameEvent,
  searchSensorStatuses,
  searchDetectEvents,
};
