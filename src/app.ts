import express from 'express';
import * as dotenv from 'dotenv';
dotenv.config();

import 'reflect-metadata';
import path from 'path';
import fs from 'fs';
import { AppDataSource } from './config/typeorm';
import routes from './routes';
import { errorHandler } from './middlewares/errorHandler';
import logger from './config/logger';
import errorMonitoringService from './services/errorMonitoringService';

const app = express();

// Initialize error monitoring service
errorMonitoringService.initialize();

// Middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Security headers
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  next();
});

// Create uploads directory if it doesn't exist
const uploadsDir = process.env.LOCAL_STORAGE_PATH || 'uploads';
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
  logger.info(`Created uploads directory: ${uploadsDir}`);
}

// Serve static files from uploads directory
app.use(`/${uploadsDir}`, express.static(path.join(process.cwd(), uploadsDir)));

// Routes
app.use('/api/v1', routes);

// 404 handler
app.use('*', (req, res, next) => {
  const { NotFoundError } = require('./utils/errorClasses');
  const { ErrorCode } = require('./constants/errorCodes');

  next(
    new NotFoundError(ErrorCode.GENERAL.RESOURCE_NOT_FOUND, {
      path: req.originalUrl,
      method: req.method,
    }),
  );
});

// Error handling middleware
app.use(errorHandler);

// Initialize database connection
AppDataSource.initialize()
  .then(() => {
    logger.info('✅ TypeORM Data Source has been initialized successfully.');
  })
  .catch((error) => {
    logger.error('❌ Error during TypeORM Data Source initialization:');
    logger.error('This is normal if PostgreSQL is not installed or configured.');
    logger.error('Please follow the SETUP_GUIDE.md to configure the database.');
    logger.error('The server will continue running without database functionality.');
    logger.error('Error details:', error.message);
  });

export default app;
