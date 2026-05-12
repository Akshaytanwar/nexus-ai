// ============================================================
// NexusAI — Rate Limiting Middleware
// Tiered limits: strict on auth, relaxed on chat
// ============================================================

import rateLimit from 'express-rate-limit';
import { config } from '../config';
import { ApiResponse } from '../types';

const limitResponse: ApiResponse = {
  success: false,
  error: 'Too many requests. Please wait before retrying.',
};

/** General API rate limit */
export const generalLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.max,
  standardHeaders: true,
  legacyHeaders: false,
  message: limitResponse,
});

/** Stricter limit for auth endpoints (prevent brute-force) */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many auth attempts. Wait 15 minutes.' },
});

/** Chat endpoint — per-user sliding window */
export const chatLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 30,
  keyGenerator: (req) => {
    // Rate limit per user ID if authenticated, else by IP
    return (req as { user?: { id: string } }).user?.id || req.ip || 'unknown';
  },
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Chat rate limit exceeded. Max 30 messages/minute.' },
});

/** File upload limit */
export const uploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 20,
  message: { success: false, error: 'Upload limit reached. Max 20 files/hour.' },
});
