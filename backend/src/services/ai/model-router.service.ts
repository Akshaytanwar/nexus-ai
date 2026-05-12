// ============================================================
// NexusAI — Model Router Service
// Single interface to route requests to the right AI provider
// ============================================================

import { AIModel, AIProvider, IMessage, EmbeddingResult } from '../../types';
import { OpenAIService } from './openai.service';
import { ClaudeService } from './claude.service';
import { getProviderFromModel } from '../../utils/helpers';
import { logger } from '../../utils/logger';

interface ChatOptions {
  maxTokens?: number;
  temperature?: number;
  systemPrompt?: string;
  userApiKeys?: { openai?: string; anthropic?: string };
}

interface ChatResult {
  content: string;
  tokens: number;
  model: string;
  provider: AIProvider;
  latency: number;
}

export class ModelRouter {
  private openaiInstances = new Map<string, OpenAIService>();
  private claudeInstances = new Map<string, ClaudeService>();

  /** Get or create a cached service instance */
  private getOpenAI(apiKey?: string): OpenAIService {
    const cacheKey = apiKey?.slice(-8) || 'default';
    if (!this.openaiInstances.has(cacheKey)) {
      this.openaiInstances.set(cacheKey, new OpenAIService(apiKey));
    }
    return this.openaiInstances.get(cacheKey)!;
  }

  private getClaude(apiKey?: string): ClaudeService {
    const cacheKey = apiKey?.slice(-8) || 'default';
    if (!this.claudeInstances.has(cacheKey)) {
      this.claudeInstances.set(cacheKey, new ClaudeService(apiKey));
    }
    return this.claudeInstances.get(cacheKey)!;
  }

  /** Route a chat request to the appropriate provider */
  async chat(
    messages: IMessage[],
    model: AIModel,
    options: ChatOptions = {}
  ): Promise<ChatResult> {
    const provider = getProviderFromModel(model);
    const start = Date.now();

    logger.info({ event: 'model_route', provider, model });

    let result: { content: string; tokens: number; model: string };

    switch (provider) {
      case 'openai': {
        const service = this.getOpenAI(options.userApiKeys?.openai);
        result = await service.chat(messages, model, options.systemPrompt, {
          maxTokens: options.maxTokens,
          temperature: options.temperature,
        });
        break;
      }

      case 'anthropic': {
        const service = this.getClaude(options.userApiKeys?.anthropic);
        result = await service.chat(messages, model, options.systemPrompt, {
          maxTokens: options.maxTokens,
          temperature: options.temperature,
        });
        break;
      }

      default:
        throw new Error(`Provider ${provider} not yet implemented`);
    }

    return { ...result, provider, latency: Date.now() - start };
  }

  /** Route a streaming chat request */
  async *streamChat(
    messages: IMessage[],
    model: AIModel,
    options: ChatOptions = {}
  ): AsyncGenerator<string> {
    const provider = getProviderFromModel(model);

    switch (provider) {
      case 'openai': {
        const service = this.getOpenAI(options.userApiKeys?.openai);
        yield* service.streamChat(messages, model, options.systemPrompt);
        break;
      }
      case 'anthropic': {
        const service = this.getClaude(options.userApiKeys?.anthropic);
        yield* service.streamChat(messages, model, options.systemPrompt);
        break;
      }
      default:
        throw new Error(`Streaming not supported for provider: ${provider}`);
    }
  }

  /** Get embeddings — always uses OpenAI */
  async embed(text: string, apiKey?: string): Promise<EmbeddingResult> {
    return this.getOpenAI(apiKey).embed(text);
  }

  async embedBatch(texts: string[], apiKey?: string): Promise<number[][]> {
    return this.getOpenAI(apiKey).embedBatch(texts);
  }
}

// Singleton export — shared across all routes
export const modelRouter = new ModelRouter();
