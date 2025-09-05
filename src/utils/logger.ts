import winston from 'winston';
import baseLogger from '../config/logger';

/**
 * Custom logger class that extends the base logger functionality
 * to include component-specific logging
 */
export class Logger {
  private logger: winston.Logger;
  private component: string;

  /**
   * Create a new logger instance for a specific component
   * @param component The name of the component using this logger
   */
  constructor(component: string) {
    this.logger = baseLogger;
    this.component = component;
  }

  /**
   * Log an info message
   * @param message The message to log
   * @param meta Additional metadata to include in the log
   */
  info(message: string, meta?: any): void {
    this.logger.info(`[${this.component}] ${message}`, meta);
  }

  /**
   * Log a warning message
   * @param message The message to log
   * @param meta Additional metadata to include in the log
   */
  warn(message: string, meta?: any): void {
    this.logger.warn(`[${this.component}] ${message}`, meta);
  }

  /**
   * Log an error message
   * @param message The message to log
   * @param meta Additional metadata to include in the log
   */
  error(message: string, meta?: any): void {
    this.logger.error(`[${this.component}] ${message}`, meta);
  }

  /**
   * Log a debug message
   * @param message The message to log
   * @param meta Additional metadata to include in the log
   */
  debug(message: string, meta?: any): void {
    this.logger.debug(`[${this.component}] ${message}`, meta);
  }
}

export default Logger;
