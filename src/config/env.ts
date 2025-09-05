import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const requiredEnv = ['PORT', 'NODE_ENV'];

requiredEnv.forEach((key) => {
  if (!process.env[key]) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
});

export const ENV = {
  port: process.env.PORT || '3000',
  nodeEnv: process.env.NODE_ENV || 'development',
};
