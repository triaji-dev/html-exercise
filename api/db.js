const { sql } = require('@vercel/postgres');

// Initialize database schema
const initDatabase = async () => {
  try {
    await sql`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        hashed_password VARCHAR(255) NOT NULL,
        progress JSONB DEFAULT '{"beginner": 0, "intermediate": 0, "advanced": 0}',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `;
    console.log('✅ Database initialized');
  } catch (error) {
    console.error('❌ Database error:', error);
    throw error;
  }
};

module.exports = { sql, initDatabase };