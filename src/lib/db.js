import mysql from 'mysql2/promise';

let pool;

/**
 * Returns a singleton mysql2 connection pool.
 * Strictly NO ORM — parameterized raw SQL only.
 */
function getDbConfig() {
  const sslEnabled = String(process.env.DB_SSL || '').toLowerCase() === 'true';
  const base = {
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    charset: 'utf8mb4_unicode_ci',
    enableKeepAlive: true,
    keepAliveInitialDelay: 10000,
    ...(sslEnabled ? { ssl: { rejectUnauthorized: false } } : {}),
  };

  const urlStr = process.env.DATABASE_URL || process.env.MYSQL_URL;
  if (urlStr) {
    const parsed = new URL(urlStr);
    return {
      ...base,
      host: parsed.hostname || '127.0.0.1',
      port: Number(parsed.port || 3306),
      user: decodeURIComponent(parsed.username || ''),
      password: decodeURIComponent(parsed.password || ''),
      database: decodeURIComponent(parsed.pathname.replace(/^\/+/, '') || ''),
    };
  }

  return {
    ...base,
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'growhys_db',
  };
}

export function getPool() {
  if (!pool) {
    pool = mysql.createPool(getDbConfig());
  }
  return pool;
}

/**
 * Execute a parameterized SQL query safely.
 * @param {string} sql
 * @param {Array} params
 */
export async function query(sql, params = []) {
  const db = getPool();
  const [rows] = await db.execute(sql, params);
  return rows;
}

/**
 * Quick health check for database connectivity.
 */
export async function checkDbHealth() {
  try {
    await query('SELECT 1 AS ok');
    return true;
  } catch {
    return false;
  }
}
