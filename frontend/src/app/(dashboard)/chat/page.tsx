'use client';

import { useEffect, useRef } from 'react';
import { useChatStore } from '@/store/chat.store';
import { MessageBubble } from '@/components/chat/message-bubble';
import { ChatInput } from '@/components/chat/chat-input';
import { TypingIndicator } from '@/components/chat/typing-indicator';
import { Bot, Zap, Globe, FileText, Code } from 'lucide-react';

const STARTER_PROMPTS = [
  { icon: Globe, text: 'Research the latest AI trends in 2025', color: 'text-blue-400' },
  { icon: Code, text: 'Write a Python FastAPI endpoint with JWT auth', color: 'text-green-400' },
  { icon: FileText, text: 'Summarize my uploaded PDF document', color: 'text-yellow-400' },
  { icon: Zap, text: 'Help me build an AI automation workflow', color: 'text-purple-400' },
];

export default function ChatPage() {
  const { activeConversation, isStreaming, streamingContent, fetchConversations, sendMessage } =
    useChatStore();
  const bottomRef = useRef<HTMLDivElement>(null);
  const messages = activeConversation?.messages || [];

  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, streamingContent]);

  const isEmpty = messages.length === 0 && !isStreaming;

  return (
    <div className="flex flex-col h-full">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto">
        {isEmpty ? (
          // Welcome screen
          <div className="flex flex-col items-center justify-center h-full text-center px-6 py-12">
            <div className="w-16 h-16 rounded-2xl bg-purple-600/20 border border-purple-700/30 flex items-center justify-center mb-4">
              <Bot className="w-8 h-8 text-purple-400" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">
              How can I help you today?
            </h2>
            <p className="text-slate-400 mb-8 max-w-md">
              I can chat, research, write code, analyze documents, and much more.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-xl w-full">
              {STARTER_PROMPTS.map((prompt) => (
                <button
                  key={prompt.text}
                  onClick={() => sendMessage(prompt.text)}
                  className="flex items-start gap-3 bg-slate-800/50 hover:bg-slate-800 border border-slate-700 rounded-xl p-4 text-left transition group"
                >
                  <prompt.icon className={`w-5 h-5 mt-0.5 ${prompt.color} flex-shrink-0`} />
                  <span className="text-sm text-slate-300 group-hover:text-white transition">
                    {prompt.text}
                  </span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
            {messages.map((msg) => (
              <MessageBubble key={msg._id} message={msg} />
            ))}

            {isStreaming && (
              <TypingIndicator content={streamingContent || undefined} />
            )}

            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {/* Input */}
      <ChatInput />
    </div>
  );
}
