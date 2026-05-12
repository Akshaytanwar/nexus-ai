// ============================================================
// NexusAI — File Upload Routes
// POST /api/files/upload — Upload and index documents for RAG
// ============================================================

import { Router, Request, Response, NextFunction } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { authenticate } from '../../middleware/auth.middleware';
import { uploadLimiter } from '../../middleware/rate-limit.middleware';
import { retriever } from '../../services/rag/retriever.service';
import { vectorStore } from '../../services/rag/vector-store.service';
import { sendSuccess, sendError } from '../../utils/helpers';
import { AuthRequest } from '../../types';
import { config } from '../../config';
import { v4 as uuidv4 } from 'uuid';
import { logger } from '../../utils/logger';

const router = Router();

// Multer configuration
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    const uploadDir = config.upload.dir;
    if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
    cb(null, uploadDir);
  },
  filename: (_req, file, cb) => {
    const uniqueId = uuidv4();
    const ext = path.extname(file.originalname);
    cb(null, `${uniqueId}${ext}`);
  },
});

const fileFilter = (_req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  if (config.upload.allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`File type ${file.mimetype} not allowed. Supported: PDF, TXT, MD, DOCX`));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: config.upload.maxSizeMB * 1024 * 1024 },
});

// POST /api/files/upload
router.post(
  '/upload',
  authenticate,
  uploadLimiter,
  upload.single('file'),
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.file) {
      sendError(res, 'No file provided', 400);
      return;
    }

    try {
      const userId = req.user!.id;
      const filePath = req.file.path;

      logger.info({
        event: 'file_upload',
        userId,
        filename: req.file.originalname,
        size: req.file.size,
      });

      // Index into vector store
      const { chunks } = await retriever.ingestFile(filePath, userId, {
        originalName: req.file.originalname,
      });

      sendSuccess(res, {
        fileId: path.basename(filePath, path.extname(filePath)),
        filename: req.file.originalname,
        size: req.file.size,
        chunks,
        indexed: true,
      }, 'File uploaded and indexed successfully', 201);
    } catch (err) {
      // Clean up uploaded file on error
      if (req.file?.path) {
        fs.unlink(req.file.path, () => {});
      }
      next(err);
    }
  }
);

// GET /api/files/stats
router.get('/stats', authenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.id;
    const documentCount = await vectorStore.count(`user_${userId}`);
    sendSuccess(res, { documentCount });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/files/clear
router.delete('/clear', authenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    await vectorStore.deleteCollection(`user_${req.user!.id}`);
    sendSuccess(res, null, 'All documents cleared');
  } catch (err) {
    next(err);
  }
});

export default router;
