const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

const cfg = {
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  allowPublicKeyRetrieval: true,
};
const DB = process.env.DB_NAME || 'mailbox';
let pool;

// Crée la base et les tables si elles n'existent pas, puis ouvre le pool de connexions
async function initDb() {
  const c = await mysql.createConnection({ ...cfg, multipleStatements: true });
  await c.query(`CREATE DATABASE IF NOT EXISTS \`${DB}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
  await c.changeUser({ database: DB });
  await c.query(fs.readFileSync(path.join(__dirname, 'database', 'schema.sql'), 'utf8'));
  await c.end();
  pool = mysql.createPool({ ...cfg, database: DB, waitForConnections: true, connectionLimit: 10, charset: 'utf8mb4' });
}

const q = (sql, params) => pool.query(sql, params).then(([rows]) => rows);

module.exports = { initDb, q };
