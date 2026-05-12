import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date | string): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date));
}

export function formatRelativeTime(date: Date | string): string {
  const now = Date.now();
  const then = new Date(date).getTime();
  const diff = now - then;

  const minute = 60 * 1000;
  const hour = 60 * minute;
  const day = 24 * hour;

  if (diff < minute) return 'Just now';
  if (diff < hour) return `${Math.floor(diff / minute)}m ago`;
  if (diff < day) return `${Math.floor(diff / hour)}h ago`;
  return `${Math.floor(diff / day)}d ago`;
}

export function truncate(str: string, length: number): string {
  return str.length > length ? str.slice(0, length) + '...' : str;
}

export function copyToClipboard(text: string): Promise<void> {
  return navigator.clipboard.writeText(text);
}

export const MODELS = [
  { value: 'gpt-4o', label: 'GPT-4o', provider: 'OpenAI', icon: '🟢' },
  { value: 'gpt-4o-mini', label: 'GPT-4o Mini', provider: 'OpenAI', icon: '🟢' },
  { value: 'claude-sonnet-4-6', label: 'Claude Sonnet', provider: 'Anthropic', icon: '🟠' },
  { value: 'claude-haiku-4-5-20251001', label: 'Claude Haiku', provider: 'Anthropic', icon: '🟠' },
  { value: 'claude-opus-4-7', label: 'Claude Opus', provider: 'Anthropic', icon: '🟠' },
  { value: 'gemini-1.5-pro', label: 'Gemini 1.5 Pro', provider: 'Google', icon: '🔵' },
] as const;

export const AGENT_TYPES = [
  {
    value: 'research',
    label: 'Research Agent',
    description: 'Web search & information synthesis',
    icon: '🔍',
  },
  {
    value: 'code',
    label: 'Code Agent',
    description: 'Code generation & debugging',
    icon: '💻',
  },
  {
    value: 'document',
    label: 'Document Agent',
    description: 'Analyze uploaded documents via RAG',
    icon: '📄',
  },
] as const;
