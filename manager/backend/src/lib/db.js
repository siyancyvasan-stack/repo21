import '../config/load-env.js';
import mysql from 'mysql2/promise';

const { DB_HOST, DB_USER, DB_PASSWORD, DB_NAME, DB_PORT, DATABASE_URL } = process.env;
const url = DATABASE_URL ? new URL(DATABASE_URL) : undefined;
const dbConfig = {
  host: DB_HOST || url?.hostname,
  user: DB_USER || (url && decodeURIComponent(url.username)),
  password: DB_PASSWORD ?? (url && decodeURIComponent(url.password)),
  database: DB_NAME || (url && decodeURIComponent(url.pathname.slice(1))),
  port: Number(DB_PORT || url?.port || 3306),
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
};

if (!dbConfig.host || !dbConfig.user || !dbConfig.database || !Number.isInteger(dbConfig.port)) {
  throw new Error('Configure MySQL in backend/.env using DB_HOST, DB_USER, DB_NAME and DB_PASSWORD or DATABASE_URL');
}

// Disable SSL if DB_SSL is explicitly false, or if connecting via localhost (often required on Hostinger production)
if (process.env.DB_SSL !== 'false' && dbConfig.host !== 'localhost' && dbConfig.host !== '127.0.0.1') {
  dbConfig.ssl = { rejectUnauthorized: false };
}

const pool = mysql.createPool(dbConfig);

export default pool;
