// ============================================================
// NexusAI Frontend — API Service Layer
// Centralized HTTP client with auth token injection
// ============================================================

import axios, { AxiosInstance, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import {
  ApiResponse, User, Conversation, ChatResponse,
  AgentRunResponse, AgentType, Message
} from '@/types';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

class ApiClient {
  private http: AxiosInstance;

  constructor() {
    this.http = axios.create({
      baseURL: BASE_URL,
      timeout: 60000,
      headers: { 'Content-Type': 'application/json' },
    });

    // Attach JWT to every request
    this.http.interceptors.request.use((config: InternalAxiosRequestConfig) => {
      const token = this.getToken();
      if (token) config.headers.Authorization = `Bearer ${token}`;
      return config;
    });

    // Global error handling
    this.http.interceptors.response.use(
      (res: AxiosResponse) => res,
      (err) => {
        if (err.response?.status === 401) {
          this.clearToken();
          window.location.href = '/login';
        }
        return Promise.reject(err);
      }
    );
  }

  private getToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('nexus_token');
  }

  setToken(token: string): void {
    localStorage.setItem('nexus_token', token);
  }

  clearToken(): void {
    localStorage.removeItem('nexus_token');
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  // ─── Auth ─────────────────────────────────────────────────

  async register(email: string, password: string, name: string) {
    const res = await this.http.post<ApiResponse<{ token: string; user: User }>>(
      '/auth/register', { email, password, name }
    );
    return res.data;
  }

  async login(email: string, password: string) {
    const res = await this.http.post<ApiResponse<{ token: string; user: User }>>(
      '/auth/login', { email, password }
    );
    if (res.data.data?.token) this.setToken(res.data.data.token);
    return res.data;
  }

  async getMe() {
    const res = await this.http.get<ApiResponse<User>>('/auth/me');
    return res.data;
  }

  async updatePreferences(preferences: Partial<User['preferences']>) {
    const res = await this.http.put<ApiResponse<User>>('/auth/preferences', preferences);
    return res.data;
  }

  async saveApiKey(provider: string, key: string) {
    const res = await this.http.put<ApiResponse<User>>('/auth/api-keys', { provider, key });
    return res.data;
  }

  // ─── Chat ─────────────────────────────────────────────────

  async sendMessage(
    message: string,
    options: {
      conversationId?: string;
      model?: string;
      useRAG?: boolean;
    } = {}
  ) {
    const res = await this.http.post<ApiResponse<ChatResponse>>('/chat', {
      message,
      ...options,
    });
    return res.data;
  }

  async getConversations(page = 1, limit = 20) {
    const res = await this.http.get<ApiResponse<Conversation[]>>(
      `/chat/conversations?page=${page}&limit=${limit}`
    );
    return res.data;
  }

  async getConversation(id: string) {
    const res = await this.http.get<ApiResponse<Conversation>>(`/chat/conversations/${id}`);
    return res.data;
  }

  async deleteConversation(id: string) {
    const res = await this.http.delete<ApiResponse>(`/chat/conversations/${id}`);
    return res.data;
  }

  // ─── Agents ───────────────────────────────────────────────

  async runAgent(task: string, agentType: AgentType, options: { model?: string; conversationId?: string } = {}) {
    const res = await this.http.post<ApiResponse<AgentRunResponse>>('/agents/run', {
      task,
      agentType,
      ...options,
    });
    return res.data;
  }

  async getAgentTypes() {
    const res = await this.http.get<ApiResponse>('/agents/types');
    return res.data;
  }

  // ─── Files ────────────────────────────────────────────────

  async uploadFile(file: File, onProgress?: (progress: number) => void) {
    const formData = new FormData();
    formData.append('file', file);

    const res = await this.http.post<ApiResponse>('/files/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (e) => {
        if (onProgress && e.total) {
          onProgress(Math.round((e.loaded * 100) / e.total));
        }
      },
    });
    return res.data;
  }

  async getFileStats() {
    const res = await this.http.get<ApiResponse<{ documentCount: number }>>('/files/stats');
    return res.data;
  }

  async clearDocuments() {
    const res = await this.http.delete<ApiResponse>('/files/clear');
    return res.data;
  }

  // ─── Streaming ────────────────────────────────────────────

  createStreamingChat(
    message: string,
    options: { conversationId?: string; model?: string; useRAG?: boolean } = {}
  ): EventSource {
    const token = this.getToken();
    const params = new URLSearchParams({
      message,
      stream: 'true',
      ...(options.conversationId && { conversationId: options.conversationId }),
      ...(options.model && { model: options.model }),
      ...(options.useRAG && { useRAG: 'true' }),
    });

    // Note: EventSource doesn't support POST or custom headers directly.
    // We use a custom SSE implementation via fetch instead.
    throw new Error('Use streamChat() method instead');
  }

  async *streamChat(
    message: string,
    options: { conversationId?: string; model?: string; useRAG?: boolean } = {}
  ): AsyncGenerator<import('@/types').StreamEvent> {
    const token = this.getToken();

    const response = await fetch(`${BASE_URL}/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: JSON.stringify({ message, stream: true, ...options }),
    });

    if (!response.ok || !response.body) {
      throw new Error(`Stream failed: ${response.status}`);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const text = decoder.decode(value, { stream: true });
      const lines = text.split('\n');

      for (const line of lines) {
        if (line.startsWith('data: ') && line !== 'data: [DONE]') {
          try {
            const event = JSON.parse(line.slice(6));
            yield event;
          } catch {
            // Skip malformed events
          }
        }
      }
    }
  }
}

export const api = new ApiClient();
