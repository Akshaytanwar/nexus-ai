// ============================================================
// NexusAI Frontend — Type Definitions
// ============================================================

export interface User {
  _id: string;
  email: string;
  name: string;
  role: 'user' | 'admin';
  preferences: UserPreferences;
  apiKeys: ApiKeyEntry[];
  createdAt: string;
}

export interface UserPreferences {
  defaultModel: string;
  theme: 'light' | 'dark' | 'system';
  streamingEnabled: boolean;
  maxTokens: number;
  temperature: number;
}

export interface ApiKeyEntry {
  provider: 'openai' | 'anthropic' | 'gemini' | 'serper';
  key: string;
  isActive: boolean;
}

export interface Message {
  _id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  metadata?: {
    tokens?: number;
    model?: string;
    latency?: number;
    sources?: RAGSource[];
  };
  createdAt: string;
}

export interface Conversation {
  _id: string;
  title: string;
  model: string;
  agentType: AgentType;
  messages: Message[];
  metadata: {
    tokenCount: number;
    filesAttached: string[];
    agentSteps: number;
  };
  updatedAt: string;
  createdAt: string;
}

export type AgentType = 'chat' | 'research' | 'code' | 'document' | 'automation';

export interface AgentStep {
  iteration: number;
  thought: string;
  action?: string;
  actionInput?: Record<string, unknown>;
  observation?: string;
  finalAnswer?: string;
}

export interface RAGSource {
  content: string;
  source: string;
  score: number;
}

export interface ChatResponse {
  message: string;
  conversationId: string;
  model: string;
  tokens: number;
  sources?: RAGSource[];
}

export interface AgentRunResponse {
  output: string;
  steps: AgentStep[];
  tokensUsed: number;
  executionTime: number;
  agentType: AgentType;
  sessionId: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface StreamEvent {
  type: 'start' | 'chunk' | 'done' | 'error';
  content?: string;
  conversationId?: string;
  messageId?: string;
  sources?: RAGSource[];
  tokens?: number;
  model?: string;
  error?: string;
}

export interface DashboardStats {
  totalConversations: number;
  totalMessages: number;
  tokensUsed: number;
  documentsIndexed: number;
}
