const { Pool } = require('pg');
require('dotenv').config();

// Cloud SQL (via Cloud Run) connects through a Unix socket.
// The DATABASE_URL should use: ?host=/cloudsql/PROJECT:REGION:INSTANCE
// For Supabase or remote Postgres, SSL is required.
// For local development, no SSL is needed.

const isProduction = process.env.NODE_ENV === 'production';
const isNeon = process.env.DATABASE_URL &&
  process.env.DATABASE_URL.includes('neon.tech');
const isSupabase = process.env.DATABASE_URL &&
  (process.env.DATABASE_URL.includes('supabase') || process.env.DATABASE_URL.includes('.co'));

// Cloud SQL uses a Unix socket path — no SSL needed for that
const isCloudSQL = process.env.DATABASE_URL && process.env.DATABASE_URL.includes('/cloudsql/');

let sslConfig = false;
if (isNeon || isSupabase) {
  sslConfig = { rejectUnauthorized: false };
} else if (isProduction && !isCloudSQL) {
  // Generic remote Postgres in production — require SSL
  sslConfig = { rejectUnauthorized: false };
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: sslConfig,
  // Connection pool tuning for Cloud Run (stateless, may spin up many instances)
  max: 5,                // Keep pool small — Cloud Run scales horizontally
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

pool.on('connect', () => {
  console.log('Connected to the PostgreSQL database successfully.');
});

pool.on('error', (err) => {
  console.error('Unexpected error on idle database client', err);
});

module.exports = pool;
