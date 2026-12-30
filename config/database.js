const { Sequelize } = require('sequelize');
// Ensure Vercel bundles pg and pg-hstore for serverless functions
require('pg');
require('pg-hstore');

const connectionString =
  process.env.DATABASE_URL_POOLED ||
  process.env.DATABASE_URL ||
  process.env.POSTGRES_URL ||
  process.env.POSTGRES_PRISMA_URL ||
  null;

const isProduction = Boolean(process.env.VERCEL || process.env.NODE_ENV === 'production');
const useSSL =
  connectionString &&
  (connectionString.includes('neon.tech') ||
    connectionString.includes('supabase.co') ||
    connectionString.includes('sslmode=require') ||
    isProduction);

let sequelize;

if (connectionString) {
  sequelize = new Sequelize(connectionString, {
    dialect: 'postgres',
    logging: false,
    pool: {
      max: isProduction ? 3 : 10,
      min: 0,
      acquire: 30000,
      idle: 10000,
      evict: 5000,
    },
    retry: {
      max: 2,
      match: [
        /SequelizeConnectionError/,
        /SequelizeConnectionTimedOutError/,
        /Authentication timed out/,
        /ECONNRESET/,
        /ETIMEDOUT/,
        /08P01/,
      ],
    },
    dialectOptions: useSSL
      ? {
          ssl: {
            require: true,
            rejectUnauthorized: false,
          },
          statement_timeout: 15000,
        }
      : {},
  });
} else if (process.env.DB_NAME) {
  sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASSWORD,
    {
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 5432,
      dialect: 'postgres',
      logging: false,
    }
  );
} else {
  console.error('CRITICAL: No database connection string configured (DATABASE_URL / POSTGRES_URL / DB_NAME).');
  sequelize = new Sequelize('postgres://unconfigured:unconfigured@127.0.0.1:5432/unconfigured', {
    dialect: 'postgres',
    logging: false,
  });
}

const isDatabaseConfigured = () => Boolean(connectionString || process.env.DB_NAME);

const testConnection = async () => {
  if (!isDatabaseConfigured()) {
    console.error('❌ Database belum dikonfigurasi. Set DATABASE_URL pada environment variable.');
    return false;
  }
  try {
    await sequelize.authenticate();
    console.log('✅ Koneksi ke database PostgreSQL berhasil!');
    return true;
  } catch (error) {
    console.error('❌ Gagal terhubung ke database:', error.message);
    return false;
  }
};

module.exports = { sequelize, testConnection, isDatabaseConfigured };
