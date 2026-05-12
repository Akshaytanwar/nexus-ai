'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn, formatRelativeTime, truncate } from '@/lib/utils';
import { useChatStore } from '@/store/chat.store';
import { useAuthStore } from '@/store/auth.store';
import {
  Bot, MessageSquare, Settings, LayoutDashboard,
  Cpu, Plus, Trash2, ChevronLeft, ChevronRight, LogOut,
  FileText, User
} from 'lucide-react';

const navItems = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/chat', icon: MessageSquare, label: 'Chat' },
  { href: '/agents', icon: Cpu, label: 'Agents' },
  { href: '/documents', icon: FileText, label: 'Documents' },
  { href: '/settings', icon: Settings, label: 'Settings' },
];

export function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const { conversations, activeConversation, loadConversation, startNewConversation, deleteConversation } = useChatStore();
  const { user, logout } = useAuthStore();

  return (
    <aside
      className={cn(
        'flex flex-col h-screen bg-slate-950 border-r border-slate-800 transition-all duration-300',
        collapsed ? 'w-16' : 'w-64'
      )}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-4 border-b border-slate-800">
        <div className="w-8 h-8 rounded-lg bg-purple-600 flex items-center justify-center flex-shrink-0">
          <Bot className="w-5 h-5 text-white" />
        </div>
        {!collapsed && (
          <span className="text-white font-bold text-lg truncate">NexusAI</span>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="ml-auto text-slate-400 hover:text-white transition"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Nav */}
      <nav className="px-2 py-3 space-y-1">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              'flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all',
              pathname === item.href
                ? 'bg-purple-600/20 text-purple-300 border border-purple-700/30'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            )}
          >
            <item.icon className="w-5 h-5 flex-shrink-0" />
            {!collapsed && <span>{item.label}</span>}
          </Link>
        ))}
      </nav>

      {/* New Chat Button */}
      {!collapsed && (
        <div className="px-3 mt-2">
          <button
            onClick={startNewConversation}
            className="w-full flex items-center gap-2 bg-purple-600/20 hover:bg-purple-600/40 border border-purple-700/30 text-purple-300 px-3 py-2 rounded-xl text-sm font-medium transition"
          >
            <Plus className="w-4 h-4" />
            New Chat
          </button>
        </div>
      )}

      {/* Recent Conversations */}
      {!collapsed && (
        <div className="flex-1 overflow-y-auto px-3 mt-4">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 px-1">
            Recent
          </p>
          <div className="space-y-1">
            {conversations.slice(0, 15).map((conv) => (
              <div
                key={conv._id}
                className={cn(
                  'group flex items-center gap-2 px-3 py-2 rounded-xl cursor-pointer transition',
                  activeConversation?._id === conv._id
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-400 hover:bg-slate-900 hover:text-white'
                )}
                onClick={() => loadConversation(conv._id)}
              >
                <MessageSquare className="w-4 h-4 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium truncate">
                    {truncate(conv.title, 25)}
                  </p>
                  <p className="text-xs text-slate-500">
                    {formatRelativeTime(conv.updatedAt)}
                  </p>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteConversation(conv._id);
                  }}
                  className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-red-400 transition"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* User Profile */}
      <div className="border-t border-slate-800 p-3">
        <div className={cn('flex items-center gap-3', collapsed && 'justify-center')}>
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center flex-shrink-0">
            <User className="w-4 h-4 text-white" />
          </div>
          {!collapsed && (
            <>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">{user?.name}</p>
                <p className="text-xs text-slate-500 truncate">{user?.email}</p>
              </div>
              <button
                onClick={logout}
                className="text-slate-400 hover:text-red-400 transition"
                title="Log out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      </div>
    </aside>
  );
}
