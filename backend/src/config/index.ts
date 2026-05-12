// ============================================================
// NexusAI — Centralized Configuration
// All environment variables validated and exported here
// ============================================================

import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

// Zod schema enforces required variables at startup
const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.string().default('5000'),
  FRONTEND_URL: z.string().default('http://localhost:3000'),

  // Database — defaults to localhost so in-memory fallback kicks in automatically
  MONGODB_URI: z.string().default('mongodb://localhost:27017/nexusai'),

  // JWT
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
  JWT_EXPIRES_IN: z.string().default('7d'),
  JWT_REFRESH_SECRET: z.string().min(32).optional(),

  // AI Providers (at least one required)
  OPENAI_API_KEY: z.string().optional(),
  ANTHROPIC_API_KEY: z.string().optional(),
  GEMINI_API_KEY: z.string().optional(),

  // Search
  SERPER_API_KEY: z.string().optional(),

  // Vector DB
  CHROMA_URL: z.string().default('http://localhost:8000'),
  PINECONE_API_KEY: z.string().optional(),
  PINECONE_INDEX: z.string().optional(),

  // File Upload
  UPLOAD_DIR: z.string().default('./uploads'),
  MAX_FILE_SIZE_MB: z.string().default('10'),

  // Rate Limiting
  RATE_LIMIT_WINDOW_MS: z.string().default('900000'),
  RATE_LIMIT_MAX: z.string().default('100'),
});

function validateEnv() {
  const result = envSchema.safeParse(process.env);

  if (!result.success) {
    console.error('❌ Invalid environment variables:');
    result.error.errors.forEach((err) => {
      console.error(`   ${err.path.join('.')}: ${err.message}`);
    });
    process.exit(1);
  }

  if (!result.data.OPENAI_API_KEY && !result.data.ANTHROPIC_API_KEY) {
    console.warn('⚠️  Warning: No AI API keys configured. Set OPENAI_API_KEY or ANTHROPIC_API_KEY.');
  }

  return result.data;
}

const env = validateEnv();

export const config = {
  env: env.NODE_ENV,
  port: parseInt(env.PORT, 10),
  frontendUrl: env.FRONTEND_URL,
  isDev: env.NODE_ENV === 'development',
  isProd: env.NODE_ENV === 'production',

  db: {
    uri: env.MONGODB_URI,
  },

  jwt: {
    secret: env.JWT_SECRET,
    expiresIn: env.JWT_EXPIRES_IN,
    refreshSecret: env.JWT_REFRESH_SECRET,
  },

  ai: {
    openai: { apiKey: env.OPENAI_API_KEY },
    anthropic: { apiKey: env.ANTHROPIC_API_KEY },
    gemini: { apiKey: env.GEMINI_API_KEY },
    defaultModel: env.OPENAI_API_KEY ? 'gpt-4o' : 'claude-sonnet-4-6',
  },

  search: {
    serperApiKey: env.SERPER_API_KEY,
  },

  vectorDb: {
    chromaUrl: env.CHROMA_URL,
    pineconeApiKey: env.PINECONE_API_KEY,
    pineconeIndex: env.PINECONE_INDEX,
  },

  upload: {
    dir: env.UPLOAD_DIR,
    maxSizeMB: parseInt(env.MAX_FILE_SIZE_MB, 10),
    allowedMimeTypes: [
      'application/pdf',
      'text/plain',
      'text/markdown',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ],
  },

  rateLimit: {
    windowMs: parseInt(env.RATE_LIMIT_WINDOW_MS, 10),
    max: parseInt(env.RATE_LIMIT_MAX, 10),
  },
} as const;

export type Config = typeof config;
