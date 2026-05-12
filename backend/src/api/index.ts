// ============================================================
// NexusAI — API Router (mounts all route modules)
// ============================================================

import { Router } from 'express';
import authRoutes from './routes/auth.routes';
import chatRoutes from './routes/chat.routes';
import agentRoutes from './routes/agent.routes';
import fileRoutes from './routes/file.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/chat', chatRoutes);
router.use('/agents', agentRoutes);
router.use('/files', fileRoutes);

// Health check
router.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'NexusAI API',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

export default router;
