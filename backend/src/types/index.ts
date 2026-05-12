// ============================================================
// NexusAI — Central Type Definitions
// All shared interfaces and types across the backend
// ============================================================

import { Request } from 'express';

// ─── Auth & User ────────────────────────────────────────────

export interface IUser {
  _id: string;
  email: string;
  name: string;
  password: string;
  role: 'user' | 'admin';
  apiKeys: IApiKey[];
  preferences: IUserPreferences;
  createdAt: Date;
  updatedAt: Date;
}

export interface IApiKey {
  provider: 'openai' | 'anthropic' | 'gemini' | 'serper';
  key: string;
  isActive: boolean;
}

export interface IUserPreferences {
  defaultModel: string;
  theme: 'light' | 'dark' | 'system';
  streamingEnabled: boolean;
  maxTokens: number;
  temperature: number;
}

export interface AuthRequest extends Request {
  user?: { id: string; email: string; role: string };
}

export interface JwtPayload {
  id: string;
  email: string;
  role: string;
  iat: number;
  exp: number;
}

// ─── Conversations & Messages ────────────────────────────────

export interface IConversation {
  _id: string;
  userId: string;
  title: string;
  model: string;
  agentType: AgentType;
  messages: IMessage[];
  metadata: ConversationMetadata;
  createdAt: Date;
  updatedAt: Date;
}

export interface IMessage {
  _id: string;
  role: 'user' | 'assistant' | 'system' | 'tool';
  content: string;
  toolCalls?: IToolCall[];
  toolResults?: IToolResult[];
  metadata: MessageMetadata;
  createdAt: Date;
}

export interface IToolCall {
  id: string;
  name: string;
  input: Record<string, unknown>;
}

export interface IToolResult {
  toolCallId: string;
  output: string;
  error?: string;
}

export interface ConversationMetadata {
  tokenCount: number;
  filesAttached: string[];
  agentSteps: number;
}

export interface MessageMetadata {
  tokens?: number;
  model?: string;
  latency?: number;
  sources?: RAGSource[];
}

// ─── AI Models ───────────────────────────────────────────────

export type AIProvider = 'openai' | 'anthropic' | 'gemini';

export type AIModel =
  | 'gpt-4o'
  | 'gpt-4o-mini'
  | 'gpt-4-turbo'
  | 'claude-sonnet-4-6'
  | 'claude-haiku-4-5-20251001'
  | 'claude-opus-4-7'
  | 'gemini-1.5-pro'
  | 'gemini-1.5-flash';

export interface ModelConfig {
  provider: AIProvider;
  model: AIModel;
  maxTokens: number;
  temperature: number;
  streaming: boolean;
}

// ─── Agents ──────────────────────────────────────────────────

export type AgentType =
  | 'chat'
  | 'research'
  | 'code'
  | 'document'
  | 'automation'
  | 'custom';

export interface AgentConfig {
  type: AgentType;
  name: string;
  description: string;
  tools: string[];
  systemPrompt: string;
  model: AIModel;
  maxIterations: number;
  memoryEnabled: boolean;
}

export interface AgentStep {
  iteration: number;
  thought: string;
  action?: string;
  actionInput?: Record<string, unknown>;
  observation?: string;
  finalAnswer?: string;
}

export interface AgentResponse {
  output: string;
  steps: AgentStep[];
  tokensUsed: number;
  executionTime: number;
}

// ─── Tools ───────────────────────────────────────────────────

export interface ToolDefinition {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  execute: (input: Record<string, unknown>) => Promise<string>;
}

export interface WebSearchResult {
  title: string;
  url: string;
  snippet: string;
  position: number;
}

// ─── RAG ─────────────────────────────────────────────────────

export interface RAGDocument {
  id: string;
  content: string;
  metadata: {
    source: string;
    page?: number;
    filename?: string;
    uploadedBy?: string;
    uploadedAt?: string;
  };
}

export interface RAGSource {
  content: string;
  source: string;
  score: number;
}

export interface EmbeddingResult {
  embedding: number[];
  tokens: number;
}

// ─── API Request/Response ────────────────────────────────────

export interface ChatRequest {
  message: string;
  conversationId?: string;
  model?: AIModel;
  agentType?: AgentType;
  useRAG?: boolean;
  files?: string[];
  stream?: boolean;
}

export interface ChatResponse {
  message: string;
  conversationId: string;
  messageId: string;
  model: string;
  steps?: AgentStep[];
  sources?: RAGSource[];
  tokensUsed: number;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  pagination?: PaginationMeta;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

// ─── File Upload ─────────────────────────────────────────────

export interface UploadedFile {
  id: string;
  originalName: string;
  filename: string;
  mimetype: string;
  size: number;
  path: string;
  userId: string;
  processed: boolean;
  chunks: number;
  uploadedAt: Date;
}
