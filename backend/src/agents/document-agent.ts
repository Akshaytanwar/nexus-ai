// ============================================================
// NexusAI — Document Agent
// Reads, analyzes, and answers questions about documents via RAG
// ============================================================

import { BaseAgent } from './base-agent';
import { retriever } from '../services/rag/retriever.service';
import { AIModel, AgentResponse } from '../types';
import { logger } from '../utils/logger';

export class DocumentAgent extends BaseAgent {
  constructor(model: AIModel = 'claude-sonnet-4-6') {
    super({
      type: 'document',
      name: 'DocumentAgent',
      description: 'Intelligent document analysis using RAG',
      tools: ['calculator'],
      model,
      maxIterations: 4,
      memoryEnabled: true,
      systemPrompt: `You are an expert document analyst.
You have access to the user's uploaded documents via retrieval.
When answering:
- Ground your answers in the retrieved document content
- Quote relevant passages when helpful
- Clearly indicate which document contains the information
- If documents don't contain the answer, say so clearly
- Be precise and accurate`,
    });
  }

  /** Override run() to use RAG retrieval before agent loop */
  async runWithRAG(
    query: string,
    userId: string,
    conversationId: string
  ): Promise<AgentResponse & { sources: { content: string; source: string; score: number }[] }> {
    const start = Date.now();

    logger.info({ event: 'document_agent_start', userId, query: query.slice(0, 100) });

    // Use RAG retriever to get relevant document chunks
    const { answer, sources, tokens } = await retriever.generateWithContext(
      query,
      userId,
      [],
      this.config.model as AIModel
    );

    return {
      output: answer,
      steps: [
        {
          iteration: 1,
          thought: 'Retrieved relevant document chunks and generated answer',
          finalAnswer: answer,
        },
      ],
      tokensUsed: tokens,
      executionTime: Date.now() - start,
      sources,
    };
  }
}
