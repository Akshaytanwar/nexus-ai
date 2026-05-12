// ============================================================
// NexusAI — Anthropic Claude Service
// Long-context reasoning, document analysis, advanced tool use
// ============================================================

import Anthropic from '@anthropic-ai/sdk';
// Package name: @anthropic-ai/sdk (not 'anthropic')
import { config } from '../../config';
import { logger } from '../../utils/logger';
import { AIModel, IMessage } from '../../types';
import { AppError } from '../../middleware/error.middleware';

export class ClaudeService {
  private client: Anthropic;

  constructor(apiKey?: string) {
    const key = apiKey || config.ai.anthropic.apiKey;
    if (!key) throw new AppError('Anthropic API key not configured', 500);
    this.client = new Anthropic({ apiKey: key });
  }

  /** Standard chat completion */
  async chat(
    messages: IMessage[],
    model: AIModel = 'claude-sonnet-4-6',
    systemPrompt?: string,
    options: { maxTokens?: number; temperature?: number } = {}
  ): Promise<{ content: string; tokens: number; model: string }> {
    const formatted = this.formatMessages(messages);
    const start = Date.now();

    const response = await this.client.messages.create({
      model,
      max_tokens: options.maxTokens || 8096,
      temperature: options.temperature ?? 0.7,
      system: systemPrompt || 'You are a helpful AI assistant.',
      messages: formatted,
    });

    const latency = Date.now() - start;
    const inputTokens = response.usage.input_tokens;
    const outputTokens = response.usage.output_tokens;

    logger.debug({
      event: 'claude_chat',
      model,
      latency,
      inputTokens,
      outputTokens,
    });

    const content =
      response.content[0].type === 'text' ? response.content[0].text : '';

    return {
      content,
      tokens: inputTokens + outputTokens,
      model: response.model,
    };
  }

  /** Streaming chat — yields text chunks */
  async *streamChat(
    messages: IMessage[],
    model: AIModel = 'claude-sonnet-4-6',
    systemPrompt?: string
  ): AsyncGenerator<string> {
    const formatted = this.formatMessages(messages);

    const stream = this.client.messages.stream({
      model,
      max_tokens: 8096,
      system: systemPrompt || 'You are a helpful AI assistant.',
      messages: formatted,
    });

    for await (const event of stream) {
      if (
        event.type === 'content_block_delta' &&
        event.delta.type === 'text_delta'
      ) {
        yield event.delta.text;
      }
    }
  }

  /** Chat with tool use */
  async chatWithTools(
    messages: IMessage[],
    tools: Anthropic.Tool[],
    model: AIModel = 'claude-sonnet-4-6',
    systemPrompt?: string
  ): Promise<Anthropic.Message> {
    const formatted = this.formatMessages(messages);

    return this.client.messages.create({
      model,
      max_tokens: 8096,
      system: systemPrompt || 'You are a helpful AI assistant.',
      messages: formatted,
      tools,
    });
  }

  /** Analyze a large document (Claude's 200K context is ideal for this) */
  async analyzeDocument(
    documentContent: string,
    question: string,
    model: AIModel = 'claude-sonnet-4-6'
  ): Promise<string> {
    const result = await this.client.messages.create({
      model,
      max_tokens: 4096,
      system: 'You are an expert document analyst. Provide accurate, concise answers.',
      messages: [
        {
          role: 'user',
          content: `Document:\n\n${documentContent}\n\n---\n\nQuestion: ${question}`,
        },
      ],
    });

    return result.content[0].type === 'text' ? result.content[0].text : '';
  }

  private formatMessages(
    messages: IMessage[]
  ): Anthropic.MessageParam[] {
    return messages
      .filter((m) => m.role === 'user' || m.role === 'assistant')
      .map((m) => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      }));
  }
}
