// ============================================================
// NexusAI — RAG Retriever Service
// Orchestrates document ingestion and retrieval-augmented generation
// ============================================================

import { vectorStore } from './vector-store.service';
import { fileReaderTool } from '../tools/file-reader.tool';
import { modelRouter } from '../ai/model-router.service';
import { logger } from '../../utils/logger';
import { RAGDocument, RAGSource, IMessage } from '../../types';
import { truncateToTokens } from '../../utils/helpers';
import { v4 as uuidv4 } from 'uuid';

export class RetrieverService {
  /** Ingest a file into the vector store */
  async ingestFile(
    filePath: string,
    userId: string,
    metadata: Record<string, string> = {}
  ): Promise<{ chunks: number }> {
    const { content, filename } = await fileReaderTool.readFile(filePath);
    const cleanContent = fileReaderTool.cleanText(content);

    // Chunk the document
    const chunks = fileReaderTool.chunkDocument(cleanContent, 1000, 200);

    const documents: RAGDocument[] = chunks.map((chunk, index) => ({
      id: uuidv4(),
      content: chunk,
      metadata: {
        source: filename,
        filename,
        chunkIndex: String(index),
        totalChunks: String(chunks.length),
        uploadedBy: userId,
        uploadedAt: new Date().toISOString(),
        ...metadata,
      },
    }));

    // Store in user-specific collection
    const collectionName = `user_${userId}`;
    await vectorStore.addDocuments(documents, collectionName);

    logger.info({
      event: 'rag_ingest',
      userId,
      filename,
      chunks: chunks.length,
    });

    return { chunks: chunks.length };
  }

  /** Retrieve relevant context for a query */
  async retrieve(
    query: string,
    userId: string,
    topK = 5
  ): Promise<RAGSource[]> {
    const collectionName = `user_${userId}`;
    return vectorStore.query(query, collectionName, topK);
  }

  /** Generate a RAG-enhanced response */
  async generateWithContext(
    query: string,
    userId: string,
    conversationHistory: IMessage[],
    model = 'gpt-4o' as const
  ): Promise<{ answer: string; sources: RAGSource[]; tokens: number }> {
    // Step 1: Retrieve relevant documents
    const sources = await this.retrieve(query, userId);

    if (sources.length === 0) {
      // No documents found — fall back to regular chat
      const result = await modelRouter.chat(
        [...conversationHistory, { role: 'user', content: query } as IMessage],
        model,
        { systemPrompt: 'You are a helpful AI assistant.' }
      );
      return { answer: result.content, sources: [], tokens: result.tokens };
    }

    // Step 2: Build context from retrieved docs
    const context = sources
      .map((s, i) => `[Source ${i + 1}] (${s.source}):\n${s.content}`)
      .join('\n\n');

    const contextTokenBudget = 3000;
    const truncatedContext = truncateToTokens(context, contextTokenBudget);

    // Step 3: Generate answer with context
    const systemPrompt = `You are a helpful AI assistant with access to documents.
Use the provided context to answer the user's question accurately.
Always cite which source(s) you used (e.g., [Source 1]).
If the context doesn't contain the answer, say so and answer from your knowledge.

CONTEXT:
${truncatedContext}`;

    const messages: IMessage[] = [
      ...conversationHistory,
      { role: 'user', content: query } as IMessage,
    ];

    const result = await modelRouter.chat(messages, model, { systemPrompt });

    return {
      answer: result.content,
      sources,
      tokens: result.tokens,
    };
  }
}

export const retriever = new RetrieverService();
