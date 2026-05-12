// ============================================================
// NexusAI — Agent Routes
// POST /api/agents/run — Execute a specific AI agent
// ============================================================

import { Router, Response, NextFunction } from 'express';
import { body, validationResult } from 'express-validator';
import { authenticate } from '../../middleware/auth.middleware';
import { chatLimiter } from '../../middleware/rate-limit.middleware';
import { ResearchAgent } from '../../agents/research-agent';
import { CodeAgent } from '../../agents/code-agent';
import { DocumentAgent } from '../../agents/document-agent';
import { sendSuccess, sendError } from '../../utils/helpers';
import { AuthRequest, AgentType, AIModel } from '../../types';

const router = Router();

// POST /api/agents/run
router.post(
  '/run',
  authenticate,
  chatLimiter,
  [
    body('task').trim().notEmpty().isLength({ max: 5000 }),
    body('agentType').isIn(['research', 'code', 'document']),
  ],
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        sendError(res, errors.array()[0].msg, 422);
        return;
      }

      const userId = req.user!.id;
      const { task, agentType, conversationId, model } = req.body as {
        task: string;
        agentType: AgentType;
        conversationId?: string;
        model?: AIModel;
      };

      const sessionId = conversationId || `${userId}_${Date.now()}`;
      const start = Date.now();

      let result;

      switch (agentType) {
        case 'research': {
          const agent = new ResearchAgent(model || 'gpt-4o');
          result = await agent.run(task, sessionId);
          break;
        }
        case 'code': {
          const agent = new CodeAgent(model || 'claude-sonnet-4-6');
          result = await agent.run(task, sessionId);
          break;
        }
        case 'document': {
          const agent = new DocumentAgent(model || 'claude-sonnet-4-6');
          result = await agent.runWithRAG(task, userId, sessionId);
          break;
        }
        default:
          sendError(res, `Unknown agent type: ${agentType}`, 400);
          return;
      }

      sendSuccess(res, {
        output: result.output,
        steps: result.steps,
        tokensUsed: result.tokensUsed,
        executionTime: result.executionTime,
        agentType,
        sessionId,
      });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/agents/types — Available agent types
router.get('/types', authenticate, (_req, res: Response) => {
  sendSuccess(res, [
    {
      type: 'research',
      name: 'Research Agent',
      description: 'Searches the web and synthesizes information from multiple sources',
      tools: ['web_search', 'calculator'],
      icon: '🔍',
    },
    {
      type: 'code',
      name: 'Code Agent',
      description: 'Generates, reviews, and debugs code across multiple languages',
      tools: ['calculator', 'web_search'],
      icon: '💻',
    },
    {
      type: 'document',
      name: 'Document Agent',
      description: 'Analyzes your uploaded documents using RAG',
      tools: ['document_retrieval'],
      icon: '📄',
    },
  ]);
});

export default router;
