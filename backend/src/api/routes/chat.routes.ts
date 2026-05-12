// ============================================================
// NexusAI — Chat Routes
// POST /api/chat — streaming and non-streaming AI responses
// ============================================================

import { Router, Response, NextFunction } from 'express';
import { body, validationResult } from 'express-validator';
import { authenticate } from '../../middleware/auth.middleware';
import { chatLimiter } from '../../middleware/rate-limit.middleware';
import { modelRouter } from '../../services/ai/model-router.service';
import { memoryService } from '../../services/memory/memory.service';
import { retriever } from '../../services/rag/retriever.service';
import { Conversation } from '../../models/conversation.model';
import { User } from '../../models/user.model';
import { sendSuccess, sendError, generateConversationTitle } from '../../utils/helpers';
import { AuthRequest, ChatRequest, AIModel } from '../../types';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

// ─── POST /api/chat ──────────────────────────────────────────
router.post(
  '/',
  authenticate,
  chatLimiter,
  [body('message').trim().notEmpty().isLength({ max: 10000 })],
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        sendError(res, 'Invalid message', 422);
        return;
      }

      const userId = req.user!.id;
      const body = req.body as ChatRequest;
      const { message, stream, useRAG, model } = body;

      // Get user's custom API keys if set
      const user = await User.findById(userId);
      const userApiKeys = {
        openai: user?.apiKeys.find((k) => k.provider === 'openai')?.key,
        anthropic: user?.apiKeys.find((k) => k.provider === 'anthropic')?.key,
      };

      const selectedModel = (model || user?.preferences?.defaultModel || 'gpt-4o') as AIModel;

      // Get or create conversation
      let conversation = body.conversationId
        ? await Conversation.findOne({ _id: body.conversationId, userId })
        : null;

      if (!conversation) {
        conversation = await Conversation.create({
          userId,
          title: generateConversationTitle(message),
          model: selectedModel,
          agentType: 'chat',
          messages: [],
        });
      }

      const conversationId = conversation._id.toString();

      // Add user message to DB
      conversation.messages.push({
        role: 'user',
        content: message,
        metadata: {},
        createdAt: new Date(),
      } as Parameters<typeof conversation.messages.push>[0]);

      // Load history into memory service
      const history = memoryService.getShortTerm(conversationId);
      if (history.length === 0) {
        await memoryService.loadFromDB(conversationId);
      }

      memoryService.addToShortTerm(conversationId, 'user', message);
      const messages = memoryService.getShortTerm(conversationId);

      // ── Streaming response ──────────────────────────────────
      if (stream) {
        res.setHeader('Content-Type', 'text/event-stream');
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('Connection', 'keep-alive');
        res.setHeader('X-Conversation-Id', conversationId);

        let fullResponse = '';

        const sendEvent = (data: object) => {
          res.write(`data: ${JSON.stringify(data)}\n\n`);
        };

        sendEvent({ type: 'start', conversationId, messageId: uuidv4() });

        try {
          if (useRAG) {
            const { answer, sources, tokens } = await retriever.generateWithContext(
              message, userId, messages, selectedModel
            );
            sendEvent({ type: 'chunk', content: answer });
            fullResponse = answer;
            sendEvent({ type: 'done', sources, tokens, model: selectedModel });
          } else {
            for await (const chunk of modelRouter.streamChat(messages, selectedModel, {
              userApiKeys,
              systemPrompt: 'You are NexusAI, a helpful and intelligent AI assistant.',
            })) {
              fullResponse += chunk;
              sendEvent({ type: 'chunk', content: chunk });
            }
            sendEvent({ type: 'done', model: selectedModel });
          }
        } catch (err) {
          sendEvent({ type: 'error', error: (err as Error).message });
        }

        // Persist assistant reply
        memoryService.addToShortTerm(conversationId, 'assistant', fullResponse);
        conversation.messages.push({
          role: 'assistant',
          content: fullResponse,
          metadata: { model: selectedModel },
          createdAt: new Date(),
        } as Parameters<typeof conversation.messages.push>[0]);
        await conversation.save();

        res.write('data: [DONE]\n\n');
        res.end();
        return;
      }

      // ── Non-streaming response ──────────────────────────────
      let result: { content: string; tokens: number };
      let sources;

      if (useRAG) {
        const ragResult = await retriever.generateWithContext(
          message, userId, messages, selectedModel
        );
        result = { content: ragResult.answer, tokens: ragResult.tokens };
        sources = ragResult.sources;
      } else {
        result = await modelRouter.chat(messages, selectedModel, {
          userApiKeys,
          systemPrompt: 'You are NexusAI, a helpful and intelligent AI assistant.',
        });
      }

      memoryService.addToShortTerm(conversationId, 'assistant', result.content);
      conversation.messages.push({
        role: 'assistant',
        content: result.content,
        metadata: { model: selectedModel, tokens: result.tokens },
        createdAt: new Date(),
      } as Parameters<typeof conversation.messages.push>[0]);
      await conversation.save();

      sendSuccess(res, {
        message: result.content,
        conversationId,
        model: selectedModel,
        tokens: result.tokens,
        sources: sources || [],
      });
    } catch (err) {
      next(err);
    }
  }
);

// ─── GET /api/chat/conversations ─────────────────────────────
router.get('/conversations', authenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = Math.min(parseInt(req.query.limit as string) || 20, 50);
    const skip = (page - 1) * limit;

    const [conversations, total] = await Promise.all([
      Conversation.find({ userId: req.user!.id })
        .sort({ updatedAt: -1 })
        .skip(skip)
        .limit(limit)
        .select('title model agentType metadata updatedAt createdAt')
        .lean(),
      Conversation.countDocuments({ userId: req.user!.id }),
    ]);

    sendSuccess(res, conversations, 'OK', 200);
  } catch (err) {
    next(err);
  }
});

// ─── GET /api/chat/conversations/:id ─────────────────────────
router.get('/conversations/:id', authenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const conversation = await Conversation.findOne({
      _id: req.params.id,
      userId: req.user!.id,
    });

    if (!conversation) {
      sendError(res, 'Conversation not found', 404);
      return;
    }

    sendSuccess(res, conversation);
  } catch (err) {
    next(err);
  }
});

// ─── DELETE /api/chat/conversations/:id ──────────────────────
router.delete('/conversations/:id', authenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const deleted = await Conversation.findOneAndDelete({
      _id: req.params.id,
      userId: req.user!.id,
    });

    if (!deleted) {
      sendError(res, 'Conversation not found', 404);
      return;
    }

    memoryService.clearShortTerm(req.params.id);
    sendSuccess(res, null, 'Conversation deleted');
  } catch (err) {
    next(err);
  }
});

export default router;
