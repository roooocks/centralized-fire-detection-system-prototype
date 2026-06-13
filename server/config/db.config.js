const { db } = require('../config/dotenv.config');
const { Pool } = require('pg');

// Client 방식도 존재하나 권장은 Pool
const pool = new Pool({
  user: db.user,
  host: db.host,
  database: db.name,
  password: db.password,
  port: db.port,
  max: 5
});

module.exports = pool;