// ============================================================
// NexusAI — Auth Routes
// POST /api/auth/register | /login | /refresh | /me
// ============================================================

import { Router, Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { body, validationResult } from 'express-validator';
import { User } from '../../models/user.model';
import { config } from '../../config';
import { sendSuccess, sendError } from '../../utils/helpers';
import { authenticate } from '../../middleware/auth.middleware';
import { authLimiter } from '../../middleware/rate-limit.middleware';
import { AuthRequest } from '../../types';

const router = Router();

const registerValidation = [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  body('name').trim().isLength({ min: 2, max: 50 }),
];

const loginValidation = [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty(),
];

// POST /api/auth/register
router.post(
  '/register',
  authLimiter,
  registerValidation,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        sendError(res, errors.array()[0].msg, 422);
        return;
      }

      const { email, name, password } = req.body as { email: string; name: string; password: string };

      const existingUser = await User.findOne({ email });
      if (existingUser) {
        sendError(res, 'Email already registered', 409);
        return;
      }

      const user = await User.create({ email, name, password });
      const token = generateToken(user._id.toString(), email, 'user');

      sendSuccess(res, { token, user }, 'Account created successfully', 201);
    } catch (err) {
      next(err);
    }
  }
);

// POST /api/auth/login
router.post(
  '/login',
  authLimiter,
  loginValidation,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        sendError(res, 'Invalid credentials format', 422);
        return;
      }

      const { email, password } = req.body as { email: string; password: string };

      const user = await User.findOne({ email }).select('+password');
      if (!user || !(await user.comparePassword(password))) {
        sendError(res, 'Invalid email or password', 401);
        return;
      }

      const token = generateToken(user._id.toString(), email, user.role);
      const userWithoutPassword = user.toJSON();

      sendSuccess(res, { token, user: userWithoutPassword }, 'Login successful');
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/auth/me
router.get(
  '/me',
  authenticate,
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const user = await User.findById(req.user!.id);
      if (!user) {
        sendError(res, 'User not found', 404);
        return;
      }
      sendSuccess(res, user);
    } catch (err) {
      next(err);
    }
  }
);

// PUT /api/auth/preferences
router.put(
  '/preferences',
  authenticate,
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const user = await User.findByIdAndUpdate(
        req.user!.id,
        { preferences: req.body },
        { new: true, runValidators: true }
      );
      sendSuccess(res, user, 'Preferences updated');
    } catch (err) {
      next(err);
    }
  }
);

// PUT /api/auth/api-keys
router.put(
  '/api-keys',
  authenticate,
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { provider, key } = req.body as { provider: string; key: string };

      const user = await User.findById(req.user!.id);
      if (!user) {
        sendError(res, 'User not found', 404);
        return;
      }

      const existingIndex = user.apiKeys.findIndex((k) => k.provider === provider);
      if (existingIndex > -1) {
        user.apiKeys[existingIndex].key = key;
      } else {
        user.apiKeys.push({ provider: provider as 'openai' | 'anthropic' | 'gemini' | 'serper', key, isActive: true });
      }

      await user.save();
      sendSuccess(res, user.toJSON(), 'API key saved');
    } catch (err) {
      next(err);
    }
  }
);

function generateToken(id: string, email: string, role: string): string {
  return jwt.sign({ id, email, role }, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn,
  } as jwt.SignOptions);
}

export default router;
