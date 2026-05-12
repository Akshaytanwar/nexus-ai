// ============================================================
// NexusAI — Agent Memory Service
// Short-term (conversation) + Long-term (persisted) memory
// ============================================================

import { IMessage } from '../../types';
import { Conversation } from '../../models/conversation.model';
import { logger } from '../../utils/logger';

interface MemoryEntry {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export class MemoryService {
  // In-memory short-term store (per conversation session)
  private sessions = new Map<string, MemoryEntry[]>();
  private readonly maxShortTermMessages = 20;

  /** Add a message to short-term memory */
  addToShortTerm(conversationId: string, role: 'user' | 'assistant', content: string): void {
    if (!this.sessions.has(conversationId)) {
      this.sessions.set(conversationId, []);
    }

    const session = this.sessions.get(conversationId)!;
    session.push({ role, content, timestamp: new Date() });

    // Sliding window — keep only last N messages
    if (session.length > this.maxShortTermMessages) {
      session.splice(0, session.length - this.maxShortTermMessages);
    }
  }

  /** Get short-term memory as IMessage array */
  getShortTerm(conversationId: string): IMessage[] {
    const session = this.sessions.get(conversationId) || [];
    return session.map((entry) => ({
      role: entry.role,
      content: entry.content,
      metadata: {},
      createdAt: entry.timestamp,
    } as IMessage));
  }

  /** Clear short-term memory for a session */
  clearShortTerm(conversationId: string): void {
    this.sessions.delete(conversationId);
  }

  /** Load conversation history from MongoDB (long-term) */
  async loadFromDB(conversationId: string): Promise<IMessage[]> {
    const conversation = await Conversation.findById(conversationId);
    if (!conversation) return [];

    // Populate short-term cache from DB
    for (const msg of conversation.messages) {
      if (msg.role === 'user' || msg.role === 'assistant') {
        this.addToShortTerm(conversationId, msg.role, msg.content);
      }
    }

    return conversation.messages as unknown as IMessage[];
  }

  /** Summarize old messages when context gets too long */
  async summarizeHistory(
    messages: IMessage[],
    keepRecent = 10
  ): Promise<{ summary: string; recentMessages: IMessage[] }> {
    if (messages.length <= keepRecent) {
      return { summary: '', recentMessages: messages };
    }

    const toSummarize = messages.slice(0, -keepRecent);
    const recentMessages = messages.slice(-keepRecent);

    // Build a summary from older messages
    const summaryText = toSummarize
      .map((m) => `${m.role.toUpperCase()}: ${m.content.slice(0, 200)}`)
      .join('\n');

    logger.debug({
      event: 'memory_summarize',
      summarized: toSummarize.length,
      kept: keepRecent,
    });

    return {
      summary: `Previous conversation summary:\n${summaryText}`,
      recentMessages,
    };
  }

  /** Build the context window for an agent call */
  buildContext(
    conversationId: string,
    systemPrompt: string
  ): { systemPrompt: string; messages: IMessage[] } {
    const messages = this.getShortTerm(conversationId);
    return { systemPrompt, messages };
  }
}

export const memoryService = new MemoryService();
