'use client';

import { Bot } from 'lucide-react';

interface TypingIndicatorProps {
  content?: string;
}

export function TypingIndicator({ content }: TypingIndicatorProps) {
  return (
    <div className="flex gap-3">
      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center flex-shrink-0 mt-1">
        <Bot className="w-4 h-4 text-white" />
      </div>

      <div className="flex-1 max-w-[80%]">
        <div className="bg-slate-800 border border-slate-700 rounded-2xl rounded-tl-sm px-4 py-3 text-sm text-slate-100">
          {content ? (
            <p className="whitespace-pre-wrap">{content}</p>
          ) : (
            <div className="flex items-center gap-1.5">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="w-2 h-2 bg-slate-400 rounded-full animate-typing-dot"
                  style={{ animationDelay: `${i * 0.16}s` }}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
