// ============================================================
// NexusAI — Chat Store (Zustand)
// Manages conversations, messages, and streaming state
// ============================================================

import { create } from 'zustand';
import { Conversation, Message, RAGSource } from '@/types';
import { api } from '@/services/api';

interface ChatState {
  conversations: Conversation[];
  activeConversation: Conversation | null;
  isStreaming: boolean;
  streamingContent: string;
  isLoading: boolean;
  selectedModel: string;
  useRAG: boolean;

  // Actions
  setSelectedModel: (model: string) => void;
  setUseRAG: (useRAG: boolean) => void;
  fetchConversations: () => Promise<void>;
  loadConversation: (id: string) => Promise<void>;
  sendMessage: (content: string) => Promise<void>;
  deleteConversation: (id: string) => Promise<void>;
  startNewConversation: () => void;
  addOptimisticMessage: (message: Partial<Message>) => void;
  appendStreamChunk: (chunk: string) => void;
  finalizeStream: (sources?: RAGSource[]) => void;
  setIsStreaming: (val: boolean) => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
  conversations: [],
  activeConversation: null,
  isStreaming: false,
  streamingContent: '',
  isLoading: false,
  selectedModel: 'gpt-4o',
  useRAG: false,

  setSelectedModel: (model) => set({ selectedModel: model }),
  setUseRAG: (useRAG) => set({ useRAG }),
  setIsStreaming: (val) => set({ isStreaming: val }),

  fetchConversations: async () => {
    const result = await api.getConversations();
    if (result.success && result.data) {
      set({ conversations: result.data });
    }
  },

  loadConversation: async (id) => {
    set({ isLoading: true });
    const result = await api.getConversation(id);
    if (result.success && result.data) {
      set({ activeConversation: result.data, isLoading: false });
    }
  },

  startNewConversation: () => {
    set({ activeConversation: null, streamingContent: '' });
  },

  addOptimisticMessage: (message) => {
    set((state) => {
      if (!state.activeConversation) {
        // Create a temporary conversation
        return {
          activeConversation: {
            _id: 'temp',
            title: 'New Conversation',
            model: state.selectedModel,
            agentType: 'chat',
            messages: [message as Message],
            metadata: { tokenCount: 0, filesAttached: [], agentSteps: 0 },
            updatedAt: new Date().toISOString(),
            createdAt: new Date().toISOString(),
          },
        };
      }

      return {
        activeConversation: {
          ...state.activeConversation,
          messages: [...state.activeConversation.messages, message as Message],
        },
      };
    });
  },

  appendStreamChunk: (chunk) => {
    set((state) => ({ streamingContent: state.streamingContent + chunk }));
  },

  finalizeStream: (sources) => {
    const { streamingContent, activeConversation } = get();
    if (!streamingContent) return;

    const assistantMessage: Message = {
      _id: Date.now().toString(),
      role: 'assistant',
      content: streamingContent,
      metadata: { sources },
      createdAt: new Date().toISOString(),
    };

    set((state) => ({
      isStreaming: false,
      streamingContent: '',
      activeConversation: state.activeConversation
        ? {
            ...state.activeConversation,
            messages: [...(state.activeConversation.messages || []), assistantMessage],
          }
        : null,
    }));
  },

  sendMessage: async (content) => {
    const { selectedModel, useRAG, activeConversation } = get();

    // Add user message optimistically
    const userMessage: Message = {
      _id: Date.now().toString(),
      role: 'user',
      content,
      createdAt: new Date().toISOString(),
    };
    get().addOptimisticMessage(userMessage);

    set({ isStreaming: true, streamingContent: '' });

    try {
      for await (const event of api.streamChat(content, {
        conversationId: activeConversation?._id !== 'temp' ? activeConversation?._id : undefined,
        model: selectedModel,
        useRAG,
      })) {
        if (event.type === 'start' && event.conversationId) {
          // Update conversation ID from server
          set((state) => ({
            activeConversation: state.activeConversation
              ? { ...state.activeConversation, _id: event.conversationId! }
              : null,
          }));
        } else if (event.type === 'chunk' && event.content) {
          get().appendStreamChunk(event.content);
        } else if (event.type === 'done') {
          get().finalizeStream(event.sources);
          get().fetchConversations();
        } else if (event.type === 'error') {
          throw new Error(event.error);
        }
      }
    } catch (err) {
      set({ isStreaming: false, streamingContent: '' });
      throw err;
    }
  },

  deleteConversation: async (id) => {
    await api.deleteConversation(id);
    set((state) => ({
      conversations: state.conversations.filter((c) => c._id !== id),
      activeConversation:
        state.activeConversation?._id === id ? null : state.activeConversation,
    }));
  },
}));
