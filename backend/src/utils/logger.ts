// ============================================================
// NexusAI — Structured Logger (Winston)
// Logs to console in dev, to files in production
// ============================================================

import winston from 'winston';
import path from 'path';
import { config } from '../config';

const { combine, timestamp, errors, json, colorize, printf } = winston.format;

// Human-readable format for development
const devFormat = combine(
  colorize({ all: true }),
  timestamp({ format: 'HH:mm:ss' }),
  errors({ stack: true }),
  printf(({ level, message, timestamp, stack, ...meta }) => {
    const metaStr = Object.keys(meta).length ? `\n${JSON.stringify(meta, null, 2)}` : '';
    return `${timestamp} [${level}]: ${stack || message}${metaStr}`;
  })
);

// JSON format for production (parseable by log aggregators)
const prodFormat = combine(
  timestamp(),
  errors({ stack: true }),
  json()
);

const transports: winston.transport[] = [
  new winston.transports.Console({
    format: config.isDev ? devFormat : prodFormat,
  }),
];

// File transports only in production
if (config.isProd) {
  transports.push(
    new winston.transports.File({
      filename: path.join('logs', 'error.log'),
      level: 'error',
      maxsize: 5 * 1024 * 1024, // 5MB
      maxFiles: 5,
    }),
    new winston.transports.File({
      filename: path.join('logs', 'combined.log'),
      maxsize: 10 * 1024 * 1024, // 10MB
      maxFiles: 10,
    })
  );
}

export const logger = winston.createLogger({
  level: config.isDev ? 'debug' : 'info',
  transports,
  // Don't crash on unhandled promise rejections
  exitOnError: false,
});

// HTTP request logger for Morgan integration
export const httpLogger = winston.createLogger({
  level: 'http',
  transports: [
    new winston.transports.Console({
      format: combine(colorize(), printf(({ message }) => message)),
    }),
  ],
});
