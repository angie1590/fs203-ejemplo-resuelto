// Conexión a PostgreSQL. La cadena de conexión se lee de la variable de entorno DATABASE_URL
// (tercer factor de The Twelve-Factor App): nunca se escribe en el código.
const { Pool } = require('pg');

const pool = process.env.DATABASE_URL
  ? new Pool({ connectionString: process.env.DATABASE_URL })
  : null;

module.exports = pool;
