// ============================================================
// NexusAI — Utility Helpers
// ============================================================

import { Response } from 'express';
import { ApiResponse } from '../types';

/** Send a standardized success response */
export function sendSuccess<T>(
  res: Response,
  data: T,
  message = 'Success',
  statusCode = 200
): void {
  const response: ApiResponse<T> = { success: true, data, message };
  res.status(statusCode).json(response);
}

/** Send a standardized error response */
export function sendError(
  res: Response,
  error: string,
  statusCode = 400
): void {
  const response: ApiResponse = { success: false, error };
  res.status(statusCode).json(response);
}

/** Sleep for N milliseconds (useful in retry logic) */
export const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

/** Retry an async function up to N times with exponential backoff */
export async function withRetry<T>(
  fn: () => Promise<T>,
  maxRetries = 3,
  baseDelayMs = 1000
): Promise<T> {
  let lastError: Error | undefined;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err as Error;
      if (attempt < maxRetries) {
        const delay = baseDelayMs * Math.pow(2, attempt - 1);
        await sleep(delay);
      }
    }
  }

  throw lastError;
}

/** Truncate text to N tokens (rough approximation: 1 token ≈ 4 chars) */
export function truncateToTokens(text: string, maxTokens: number): string {
  const maxChars = maxTokens * 4;
  if (text.length <= maxChars) return text;
  return text.slice(0, maxChars) + '...[truncated]';
}

/** Extract text content from a buffer based on mime type */
export function extractTextContent(buffer: Buffer, mimeType: string): string {
  if (mimeType === 'text/plain' || mimeType === 'text/markdown') {
    return buffer.toString('utf-8');
  }
  // PDF and Word docs handled by dedicated services
  throw new Error(`Direct text extraction not supported for ${mimeType}`);
}

/** Parse AI model string to provider */
export function getProviderFromModel(model: string): 'openai' | 'anthropic' | 'gemini' {
  if (model.startsWith('gpt-')) return 'openai';
  if (model.startsWith('claude-')) return 'anthropic';
  if (model.startsWith('gemini-')) return 'gemini';
  throw new Error(`Unknown model provider for: ${model}`);
}

/** Sanitize user input to prevent prompt injection */
export function sanitizePrompt(input: string): string {
  return input
    .replace(/<\|im_start\|>/g, '')
    .replace(/<\|im_end\|>/g, '')
    .replace(/\[INST\]/g, '')
    .replace(/\[\/INST\]/g, '')
    .trim();
}

/** Generate a short conversation title from first message */
export function generateConversationTitle(message: string): string {
  const words = message.trim().split(/\s+/).slice(0, 6).join(' ');
  return words.length > 50 ? words.slice(0, 50) + '...' : words;
}

/** Format bytes to human-readable string */
export function formatBytes(bytes: number): string {
  const units = ['B', 'KB', 'MB', 'GB'];
  let size = bytes;
  let unitIndex = 0;
  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex++;
  }
  return `${size.toFixed(2)} ${units[unitIndex]}`;
}
