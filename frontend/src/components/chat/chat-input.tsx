'use client';

import { useState, useRef, KeyboardEvent } from 'react';
import { cn, MODELS } from '@/lib/utils';
import { useChatStore } from '@/store/chat.store';
import { toast } from 'sonner';
import {
  Send, Loader2, Database, ChevronDown, Paperclip, Mic
} from 'lucide-react';

export function ChatInput() {
  const [input, setInput] = useState('');
  const [showModelPicker, setShowModelPicker] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const { sendMessage, isStreaming, selectedModel, setSelectedModel, useRAG, setUseRAG } =
    useChatStore();

  const selectedModelInfo = MODELS.find((m) => m.value === selectedModel) || MODELS[0];

  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed || isStreaming) return;

    setInput('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';

    try {
      await sendMessage(trimmed);
    } catch (err: unknown) {
      const error = err as Error;
      toast.error(error?.message || 'Failed to send message');
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    // Auto-resize
    e.target.style.height = 'auto';
    e.target.style.height = `${Math.min(e.target.scrollHeight, 200)}px`;
  };

  return (
    <div className="border-t border-slate-800 bg-slate-950 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Options bar */}
        <div className="flex items-center gap-3 mb-3">
          {/* Model Picker */}
          <div className="relative">
            <button
              onClick={() => setShowModelPicker(!showModelPicker)}
              className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 text-xs px-3 py-1.5 rounded-lg transition"
            >
              <span>{selectedModelInfo.icon}</span>
              <span>{selectedModelInfo.label}</span>
              <ChevronDown className="w-3 h-3" />
            </button>

            {showModelPicker && (
              <div className="absolute bottom-full left-0 mb-2 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl overflow-hidden z-10 min-w-[200px]">
                {MODELS.map((model) => (
                  <button
                    key={model.value}
                    onClick={() => {
                      setSelectedModel(model.value);
                      setShowModelPicker(false);
                    }}
                    className={cn(
                      'w-full flex items-center gap-2 px-4 py-2.5 text-sm text-left transition',
                      selectedModel === model.value
                        ? 'bg-purple-600/20 text-purple-300'
                        : 'text-slate-300 hover:bg-slate-700'
                    )}
                  >
                    <span>{model.icon}</span>
                    <div>
                      <p className="font-medium">{model.label}</p>
                      <p className="text-xs text-slate-500">{model.provider}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* RAG Toggle */}
          <button
            onClick={() => setUseRAG(!useRAG)}
            className={cn(
              'flex items-center gap-2 text-xs px-3 py-1.5 rounded-lg border transition',
              useRAG
                ? 'bg-green-900/30 border-green-700/50 text-green-400'
                : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-300'
            )}
          >
            <Database className="w-3 h-3" />
            {useRAG ? 'RAG On' : 'RAG Off'}
          </button>
        </div>

        {/* Input Area */}
        <div className="flex items-end gap-3 bg-slate-900 border border-slate-700 rounded-2xl p-3 focus-within:border-purple-500/50 transition">
          <button className="text-slate-500 hover:text-slate-300 transition p-1">
            <Paperclip className="w-5 h-5" />
          </button>

          <textarea
            ref={textareaRef}
            value={input}
            onChange={handleTextareaChange}
            onKeyDown={handleKeyDown}
            placeholder="Message NexusAI... (Shift+Enter for new line)"
            rows={1}
            className="flex-1 bg-transparent text-white placeholder-slate-500 resize-none outline-none text-sm leading-relaxed max-h-[200px]"
          />

          <div className="flex items-center gap-2">
            <button className="text-slate-500 hover:text-slate-300 transition p-1">
              <Mic className="w-5 h-5" />
            </button>
            <button
              onClick={handleSend}
              disabled={!input.trim() || isStreaming}
              className="flex items-center justify-center w-8 h-8 rounded-xl bg-purple-600 hover:bg-purple-700 disabled:opacity-40 disabled:cursor-not-allowed transition"
            >
              {isStreaming ? (
                <Loader2 className="w-4 h-4 text-white animate-spin" />
              ) : (
                <Send className="w-4 h-4 text-white" />
              )}
            </button>
          </div>
        </div>

        <p className="text-xs text-slate-600 text-center mt-2">
          NexusAI can make mistakes. Verify important information.
        </p>
      </div>
    </div>
  );
}
