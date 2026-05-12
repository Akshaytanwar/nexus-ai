// ============================================================
// NexusAI — OpenAI Service
// Handles chat completions, streaming, embeddings, and tool calls
// ============================================================

import OpenAI from 'openai';
import { config } from '../../config';
import { logger } from '../../utils/logger';
import { AIModel, IMessage, EmbeddingResult } from '../../types';
import { AppError } from '../../middleware/error.middleware';

export class OpenAIService {
  private client: OpenAI;

  constructor(apiKey?: string) {
    const key = apiKey || config.ai.openai.apiKey;
    if (!key) throw new AppError('OpenAI API key not configured', 500);
    this.client = new OpenAI({ apiKey: key });
  }

  /** Standard chat completion */
  async chat(
    messages: IMessage[],
    model: AIModel = 'gpt-4o',
    systemPrompt?: string,
    options: { maxTokens?: number; temperature?: number } = {}
  ): Promise<{ content: string; tokens: number; model: string }> {
    const formattedMessages = this.formatMessages(messages, systemPrompt);

    const start = Date.now();
    const response = await this.client.chat.completions.create({
      model,
      messages: formattedMessages,
      max_tokens: options.maxTokens || 2000,
      temperature: options.temperature ?? 0.7,
    });

    const latency = Date.now() - start;
    logger.debug({ event: 'openai_chat', model, latency, tokens: response.usage?.total_tokens });

    return {
      content: response.choices[0].message.content || '',
      tokens: response.usage?.total_tokens || 0,
      model: response.model,
    };
  }

  /** Streaming chat — yields chunks for SSE */
  async *streamChat(
    messages: IMessage[],
    model: AIModel = 'gpt-4o',
    systemPrompt?: string
  ): AsyncGenerator<string> {
    const formattedMessages = this.formatMessages(messages, systemPrompt);

    const stream = await this.client.chat.completions.create({
      model,
      messages: formattedMessages,
      stream: true,
    });

    for await (const chunk of stream) {
      const delta = chunk.choices[0]?.delta?.content;
      if (delta) yield delta;
    }
  }

  /** Chat with tool/function calling */
  async chatWithTools(
    messages: IMessage[],
    tools: OpenAI.Chat.Completions.ChatCompletionTool[],
    model: AIModel = 'gpt-4o',
    systemPrompt?: string
  ): Promise<OpenAI.Chat.Completions.ChatCompletion> {
    const formattedMessages = this.formatMessages(messages, systemPrompt);

    return this.client.chat.completions.create({
      model,
      messages: formattedMessages,
      tools,
      tool_choice: 'auto',
    });
  }

  /** Generate embeddings for RAG */
  async embed(text: string): Promise<EmbeddingResult> {
    const response = await this.client.embeddings.create({
      model: 'text-embedding-3-small',
      input: text.slice(0, 8000), // Ensure within limit
    });

    return {
      embedding: response.data[0].embedding,
      tokens: response.usage.total_tokens,
    };
  }

  /** Embed multiple texts in batch */
  async embedBatch(texts: string[]): Promise<number[][]> {
    const response = await this.client.embeddings.create({
      model: 'text-embedding-3-small',
      input: texts.map((t) => t.slice(0, 8000)),
    });

    return response.data
      .sort((a, b) => a.index - b.index)
      .map((d) => d.embedding);
  }

  private formatMessages(
    messages: IMessage[],
    systemPrompt?: string
  ): OpenAI.Chat.Completions.ChatCompletionMessageParam[] {
    const formatted: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [];

    if (systemPrompt) {
      formatted.push({ role: 'system', content: systemPrompt });
    }

    for (const msg of messages) {
      if (msg.role === 'user' || msg.role === 'assistant' || msg.role === 'system') {
        formatted.push({ role: msg.role, content: msg.content });
      }
    }

    return formatted;
  }
}
