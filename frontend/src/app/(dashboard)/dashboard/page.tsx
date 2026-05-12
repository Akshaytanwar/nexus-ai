'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { useChatStore } from '@/store/chat.store';
import { api } from '@/services/api';
import { MessageSquare, Zap, FileText, TrendingUp, Bot, Code, Globe, Database } from 'lucide-react';

interface Stats {
  conversations: number;
  documents: number;
}

export default function DashboardPage() {
  const { user } = useAuthStore();
  const { conversations, fetchConversations } = useChatStore();
  const [stats, setStats] = useState<Stats>({ conversations: 0, documents: 0 });

  useEffect(() => {
    fetchConversations();
    api.getFileStats().then((r) => {
      if (r.success && r.data) {
        setStats((s) => ({ ...s, documents: r.data!.documentCount }));
      }
    });
  }, [fetchConversations]);

  useEffect(() => {
    setStats((s) => ({ ...s, conversations: conversations.length }));
  }, [conversations]);

  const cards = [
    {
      label: 'Conversations',
      value: stats.conversations,
      icon: MessageSquare,
      color: 'from-purple-500/20 to-purple-600/5',
      border: 'border-purple-700/30',
      iconColor: 'text-purple-400',
    },
    {
      label: 'Documents Indexed',
      value: stats.documents,
      icon: FileText,
      color: 'from-blue-500/20 to-blue-600/5',
      border: 'border-blue-700/30',
      iconColor: 'text-blue-400',
    },
    {
      label: 'AI Model',
      value: user?.preferences?.defaultModel || 'GPT-4o',
      icon: Bot,
      color: 'from-green-500/20 to-green-600/5',
      border: 'border-green-700/30',
      iconColor: 'text-green-400',
    },
    {
      label: 'Plan',
      value: user?.role === 'admin' ? 'Admin' : 'Free',
      icon: TrendingUp,
      color: 'from-orange-500/20 to-orange-600/5',
      border: 'border-orange-700/30',
      iconColor: 'text-orange-400',
    },
  ];

  return (
    <div className="flex-1 overflow-y-auto p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">
          Good {getGreeting()}, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p className="text-slate-400 mt-1">Here&apos;s your AI workspace overview.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {cards.map((card) => (
          <div
            key={card.label}
            className={`bg-gradient-to-br ${card.color} border ${card.border} rounded-2xl p-5`}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-slate-400 text-sm">{card.label}</p>
                <p className="text-2xl font-bold text-white mt-1">{card.value}</p>
              </div>
              <card.icon className={`w-6 h-6 ${card.iconColor}`} />
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="mb-8">
        <h2 className="text-lg font-semibold text-white mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {quickActions.map((action) => (
            <a
              key={action.label}
              href={action.href}
              className="flex flex-col items-center gap-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 rounded-2xl p-5 transition group"
            >
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center ${action.bg}`}
              >
                <action.icon className={`w-5 h-5 ${action.color}`} />
              </div>
              <span className="text-sm text-slate-400 group-hover:text-white transition text-center">
                {action.label}
              </span>
            </a>
          ))}
        </div>
      </div>

      {/* Recent Conversations */}
      <div>
        <h2 className="text-lg font-semibold text-white mb-4">Recent Conversations</h2>
        <div className="space-y-2">
          {conversations.slice(0, 5).map((conv) => (
            <a
              key={conv._id}
              href="/chat"
              className="flex items-center gap-3 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl px-4 py-3 transition"
            >
              <MessageSquare className="w-4 h-4 text-slate-500 flex-shrink-0" />
              <span className="text-slate-300 text-sm truncate flex-1">{conv.title}</span>
              <span className="text-xs text-slate-600 flex-shrink-0">{conv.model}</span>
            </a>
          ))}
          {conversations.length === 0 && (
            <p className="text-slate-500 text-sm text-center py-8">
              No conversations yet. Start chatting!
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}

const quickActions = [
  { label: 'New Chat', href: '/chat', icon: MessageSquare, color: 'text-purple-400', bg: 'bg-purple-900/30' },
  { label: 'Run Agent', href: '/agents', icon: Bot, color: 'text-blue-400', bg: 'bg-blue-900/30' },
  { label: 'Upload Doc', href: '/documents', icon: FileText, color: 'text-green-400', bg: 'bg-green-900/30' },
  { label: 'Web Search', href: '/agents', icon: Globe, color: 'text-orange-400', bg: 'bg-orange-900/30' },
];
