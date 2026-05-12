// ============================================================
// NexusAI — Global Error Handler Middleware
// Catches all unhandled errors and returns consistent responses
// ============================================================

import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';
import { ApiResponse } from '../types';

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly isOperational: boolean;

  constructor(message: string, statusCode = 400, isOperational = true) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    Error.captureStackTrace(this, this.constructor);
  }
}

export function errorHandler(
  err: Error | AppError,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction
): void {
  const isAppError = err instanceof AppError;
  const statusCode = isAppError ? err.statusCode : 500;

  // Log all errors; only include stack trace in dev
  logger.error({
    message: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
    statusCode,
  });

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    res.status(422).json({
      success: false,
      error: 'Validation failed',
      details: err.message,
    } as ApiResponse);
    return;
  }

  // JWT errors re-thrown as AppError in auth middleware — caught here as fallback
  if (err.name === 'JsonWebTokenError') {
    res.status(401).json({ success: false, error: 'Invalid token' } as ApiResponse);
    return;
  }

  // Mongoose duplicate key
  if ((err as NodeJS.ErrnoException).code === '11000') {
    res.status(409).json({ success: false, error: 'Duplicate entry' } as ApiResponse);
    return;
  }

  const response: ApiResponse = {
    success: false,
    error: isAppError || process.env.NODE_ENV === 'development' ? err.message : 'Internal server error',
  };

  res.status(statusCode).json(response);
}

export function notFound(req: Request, res: Response): void {
  res.status(404).json({
    success: false,
    error: `Route ${req.method} ${req.path} not found`,
  } as ApiResponse);
}
