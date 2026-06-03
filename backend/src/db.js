const { Pool } = require('pg');
require('dotenv').config();

const isProduction = process.env.NODE_ENV === 'production';
const hasSupabase = process.env.DATABASE_URL && (process.env.DATABASE_URL.includes('supabase') || process.env.DATABASE_URL.includes('.co'));

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  // Enable SSL rejectUnauthorized: false for Supabase cloud DB connection,
  // which prevents certificate handshake rejection errors.
  ssl: hasSupabase ? { rejectUnauthorized: false } : false
});

pool.on('connect', () => {
  console.log('Connected to the PostgreSQL database successfully.');
});

pool.on('error', (err) => {
  console.error('Unexpected error on idle database client', err);
});

module.exports = pool;
