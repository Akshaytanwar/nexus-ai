// ============================================================
// NexusAI — Express Server Entry Point
// ============================================================

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import mongoose from 'mongoose';
import { createServer } from 'http';
import { Server as SocketServer } from 'socket.io';

import { config } from './config';
import { logger } from './utils/logger';
import apiRouter from './api';
import { errorHandler, notFound } from './middleware/error.middleware';
import { generalLimiter } from './middleware/rate-limit.middleware';

const app = express();
const httpServer = createServer(app);

// ─── Socket.IO (for real-time streaming) ─────────────────────
const io = new SocketServer(httpServer, {
  cors: {
    origin: config.frontendUrl,
    methods: ['GET', 'POST'],
  },
});

io.on('connection', (socket) => {
  logger.debug({ event: 'socket_connect', id: socket.id });

  socket.on('join_room', (conversationId: string) => {
    socket.join(conversationId);
  });

  socket.on('disconnect', () => {
    logger.debug({ event: 'socket_disconnect', id: socket.id });
  });
});

// ─── Security Middleware ──────────────────────────────────────
app.use(helmet());
app.use(cors({
  origin: [config.frontendUrl, 'http://localhost:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
}));

// ─── Logging ──────────────────────────────────────────────────
app.use(morgan(config.isDev ? 'dev' : 'combined'));

// ─── Body Parsing ─────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ─── Rate Limiting ────────────────────────────────────────────
app.use('/api', generalLimiter);

// ─── Routes ──────────────────────────────────────────────────
app.use('/api', apiRouter);

// ─── Error Handling ───────────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

// ─── Database Connection ──────────────────────────────────────
async function connectDB(): Promise<void> {
  try {
    let uri = config.db.uri;

    // Auto-start in-memory MongoDB when URI points to localhost and no real MongoDB is available
    if (uri.includes('localhost') || uri.includes('127.0.0.1')) {
      try {
        await mongoose.connect(uri, { serverSelectionTimeoutMS: 2000 });
        logger.info('✅ MongoDB connected (local)');
        return;
      } catch {
        logger.warn('⚠️  Local MongoDB unavailable — starting in-memory MongoDB...');
        const { MongoMemoryServer } = await import('mongodb-memory-server');
        const memServer = await MongoMemoryServer.create();
        uri = memServer.getUri();
        logger.info(`🗄️  In-memory MongoDB started at ${uri}`);

        // Graceful cleanup on exit
        process.on('exit', () => memServer.stop());
        process.on('SIGTERM', () => memServer.stop());
      }
    }

    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    logger.info('✅ MongoDB connected');
  } catch (err) {
    logger.error({ event: 'mongodb_error', err });
    process.exit(1);
  }
}

// ─── Start Server ─────────────────────────────────────────────
async function bootstrap(): Promise<void> {
  await connectDB();

  httpServer.listen(config.port, () => {
    logger.info(`🚀 NexusAI API running on http://localhost:${config.port}`);
    logger.info(`📡 WebSocket server ready`);
    logger.info(`🌍 Environment: ${config.env}`);
  });
}

// Graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('SIGTERM received, shutting down gracefully...');
  await mongoose.disconnect();
  httpServer.close(() => {
    logger.info('HTTP server closed');
    process.exit(0);
  });
});

bootstrap().catch((err) => {
  logger.error({ event: 'bootstrap_failed', err });
  process.exit(1);
});

export { app, io };
