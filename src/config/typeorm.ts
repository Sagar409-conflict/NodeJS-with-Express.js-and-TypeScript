import { DataSource } from 'typeorm';
import { User } from '../entities/User';
import { File } from '../entities/File';

// Use PostgreSQL as the default database
const isDevelopment = process.env.NODE_ENV === 'development';
const useSqlite = process.env.USE_SQLITE === 'true';

export const AppDataSource = new DataSource(
  useSqlite
    ? {
        // SQLite Configuration (Fallback only)
        type: 'better-sqlite3',
        database: process.env.SQLITE_DB || './data/database.sqlite',
        entities: [User, File],
        synchronize: true,
        logging: isDevelopment,
      }
    : {
        // PostgreSQL Configuration (Default)
        type: 'postgres',
        host: process.env.TYPEORM_HOST || 'localhost',
        port: Number(process.env.TYPEORM_PORT) || 5432,
        username: process.env.TYPEORM_USER || 'postgres',
        password: process.env.TYPEORM_PASSWORD || 'postgres',
        database: process.env.TYPEORM_DB || 'nodejs_boilerplate',
        entities: [User, File],
        synchronize: isDevelopment,
        logging: isDevelopment,
        ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
        connectTimeoutMS: 10000,
        extra: {
          max: 10,
          idleTimeoutMillis: 30000,
          connectionTimeoutMillis: 10000,
        },
      },
);
