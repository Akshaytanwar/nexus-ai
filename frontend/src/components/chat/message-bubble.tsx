'use client';

import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { cn, copyToClipboard, formatDate } from '@/lib/utils';
import { Message, RAGSource } from '@/types';
import { Bot, User, Copy, Check, ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';

interface MessageBubbleProps {
  message: Message;
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const [copied, setCopied] = useState(false);
  const [showSources, setShowSources] = useState(false);
  const isUser = message.role === 'user';
  const sources = message.metadata?.sources || [];

  const handleCopy = async () => {
    await copyToClipboard(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={cn('flex gap-3 group', isUser && 'flex-row-reverse')}>
      {/* Avatar */}
      <div
        className={cn(
          'w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-1',
          isUser
            ? 'bg-gradient-to-br from-purple-500 to-pink-500'
            : 'bg-gradient-to-br from-blue-500 to-cyan-500'
        )}
      >
        {isUser ? (
          <User className="w-4 h-4 text-white" />
        ) : (
          <Bot className="w-4 h-4 text-white" />
        )}
      </div>

      {/* Content */}
      <div className={cn('flex-1 max-w-[80%]', isUser && 'flex flex-col items-end')}>
        {/* Bubble */}
        <div
          className={cn(
            'relative rounded-2xl px-4 py-3 text-sm',
            isUser
              ? 'bg-purple-600 text-white rounded-tr-sm'
              : 'bg-slate-800 text-slate-100 rounded-tl-sm border border-slate-700'
          )}
        >
          {isUser ? (
            <p className="whitespace-pre-wrap">{message.content}</p>
          ) : (
            <div className="prose prose-invert prose-sm max-w-none">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  code({ className, children, ...props }) {
                    const match = /language-(\w+)/.exec(className || '');
                    const isBlock = !!(props as { node?: { type: string } }).node && match;
                    return isBlock ? (
                      <div className="not-prose my-2">
                        <div className="flex items-center justify-between bg-slate-900 rounded-t-lg px-3 py-1.5">
                          <span className="text-xs text-slate-400">{match[1]}</span>
                          <CopyCodeButton code={String(children)} />
                        </div>
                        <SyntaxHighlighter
                          style={vscDarkPlus}
                          language={match[1]}
                          PreTag="div"
                          className="!mt-0 !rounded-t-none !rounded-b-lg"
                        >
                          {String(children).replace(/\n$/, '')}
                        </SyntaxHighlighter>
                      </div>
                    ) : (
                      <code className="bg-slate-700 rounded px-1 py-0.5 text-xs">{children}</code>
                    );
                  },
                  a: ({ href, children }) => (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-purple-400 hover:text-purple-300 underline"
                    >
                      {children}
                    </a>
                  ),
                }}
              >
                {message.content}
              </ReactMarkdown>
            </div>
          )}

          {/* Copy button */}
          <button
            onClick={handleCopy}
            className="absolute -top-2 -right-2 opacity-0 group-hover:opacity-100 transition bg-slate-700 hover:bg-slate-600 p-1 rounded-lg"
          >
            {copied ? (
              <Check className="w-3 h-3 text-green-400" />
            ) : (
              <Copy className="w-3 h-3 text-slate-400" />
            )}
          </button>
        </div>

        {/* Sources from RAG */}
        {sources.length > 0 && (
          <div className="mt-2 w-full">
            <button
              onClick={() => setShowSources(!showSources)}
              className="flex items-center gap-1 text-xs text-slate-500 hover:text-slate-300 transition"
            >
              {showSources ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              {sources.length} source{sources.length > 1 ? 's' : ''} used
            </button>
            {showSources && (
              <div className="mt-2 space-y-2">
                {sources.map((source: RAGSource, i: number) => (
                  <div
                    key={i}
                    className="bg-slate-900 border border-slate-700 rounded-xl p-3 text-xs"
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <ExternalLink className="w-3 h-3 text-purple-400" />
                      <span className="text-purple-400 font-medium">{source.source}</span>
                      <span className="text-slate-500">
                        {Math.round(source.score * 100)}% match
                      </span>
                    </div>
                    <p className="text-slate-400 line-clamp-2">{source.content}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Timestamp + model */}
        <div className="flex items-center gap-2 mt-1 px-1">
          <span className="text-xs text-slate-500">
            {formatDate(message.createdAt)}
          </span>
          {message.metadata?.model && (
            <span className="text-xs text-slate-600">{message.metadata.model}</span>
          )}
          {message.metadata?.tokens && (
            <span className="text-xs text-slate-600">{message.metadata.tokens} tokens</span>
          )}
        </div>
      </div>
    </div>
  );
}

function CopyCodeButton({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await copyToClipboard(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      onClick={handleCopy}
      className="flex items-center gap-1 text-xs text-slate-400 hover:text-white transition"
    >
      {copied ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
      {copied ? 'Copied!' : 'Copy'}
    </button>
  );
}
