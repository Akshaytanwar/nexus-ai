'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { useAuthStore } from '@/store/auth.store';
import { api } from '@/services/api';
import { MODELS } from '@/lib/utils';
import { Eye, EyeOff, Save, Key, Sliders, Loader2 } from 'lucide-react';

const apiKeySchema = z.object({
  provider: z.enum(['openai', 'anthropic', 'gemini', 'serper']),
  key: z.string().min(10, 'Key too short'),
});

const preferencesSchema = z.object({
  defaultModel: z.string(),
  maxTokens: z.number().min(100).max(32000),
  temperature: z.number().min(0).max(2),
  streamingEnabled: z.boolean(),
});

type ApiKeyForm = z.infer<typeof apiKeySchema>;
type PreferencesForm = z.infer<typeof preferencesSchema>;

export default function SettingsPage() {
  const { user, updateUser } = useAuthStore();
  const [showKey, setShowKey] = useState(false);
  const [activeTab, setActiveTab] = useState<'preferences' | 'api-keys'>('preferences');

  const apiKeyForm = useForm<ApiKeyForm>({
    resolver: zodResolver(apiKeySchema),
    defaultValues: { provider: 'openai', key: '' },
  });

  const prefsForm = useForm<PreferencesForm>({
    resolver: zodResolver(preferencesSchema),
    defaultValues: {
      defaultModel: user?.preferences?.defaultModel || 'gpt-4o',
      maxTokens: user?.preferences?.maxTokens || 2000,
      temperature: user?.preferences?.temperature || 0.7,
      streamingEnabled: user?.preferences?.streamingEnabled ?? true,
    },
  });

  const onSaveApiKey = async (data: ApiKeyForm) => {
    try {
      await api.saveApiKey(data.provider, data.key);
      toast.success(`${data.provider} API key saved`);
      apiKeyForm.reset({ provider: data.provider, key: '' });
    } catch {
      toast.error('Failed to save API key');
    }
  };

  const onSavePreferences = async (data: PreferencesForm) => {
    try {
      const result = await api.updatePreferences(data);
      if (result.success && result.data) {
        updateUser({ preferences: result.data.preferences });
        toast.success('Preferences saved');
      }
    } catch {
      toast.error('Failed to save preferences');
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 max-w-2xl mx-auto w-full">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Settings</h1>
        <p className="text-slate-400 mt-1">Manage your preferences and API keys.</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        {[
          { key: 'preferences', label: 'Preferences', icon: Sliders },
          { key: 'api-keys', label: 'API Keys', icon: Key },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key as typeof activeTab)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition ${
              activeTab === tab.key
                ? 'bg-purple-600/20 text-purple-300 border border-purple-700/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Preferences */}
      {activeTab === 'preferences' && (
        <form
          onSubmit={prefsForm.handleSubmit(onSavePreferences)}
          className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5"
        >
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Default AI Model
            </label>
            <select
              {...prefsForm.register('defaultModel')}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              {MODELS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.icon} {m.label} ({m.provider})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Max Tokens ({prefsForm.watch('maxTokens')})
            </label>
            <input
              type="range"
              min="100"
              max="8000"
              step="100"
              {...prefsForm.register('maxTokens', { valueAsNumber: true })}
              className="w-full accent-purple-500"
            />
            <div className="flex justify-between text-xs text-slate-500 mt-1">
              <span>100</span>
              <span>8,000</span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Temperature ({prefsForm.watch('temperature')?.toFixed(1)}) — Creativity
            </label>
            <input
              type="range"
              min="0"
              max="2"
              step="0.1"
              {...prefsForm.register('temperature', { valueAsNumber: true })}
              className="w-full accent-purple-500"
            />
            <div className="flex justify-between text-xs text-slate-500 mt-1">
              <span>0 - Precise</span>
              <span>2 - Creative</span>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-300">Streaming Responses</p>
              <p className="text-xs text-slate-500">Show responses as they are generated</p>
            </div>
            <input
              type="checkbox"
              {...prefsForm.register('streamingEnabled')}
              className="w-5 h-5 accent-purple-500 rounded"
            />
          </div>

          <button
            type="submit"
            disabled={prefsForm.formState.isSubmitting}
            className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white px-5 py-2.5 rounded-xl text-sm font-medium transition"
          >
            {prefsForm.formState.isSubmitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            Save Preferences
          </button>
        </form>
      )}

      {/* API Keys */}
      {activeTab === 'api-keys' && (
        <div className="space-y-4">
          <div className="bg-blue-900/20 border border-blue-700/30 rounded-xl p-4">
            <p className="text-sm text-blue-300">
              🔒 Your API keys are encrypted and stored securely. They are only used for your
              requests and never shared.
            </p>
          </div>

          <form
            onSubmit={apiKeyForm.handleSubmit(onSaveApiKey)}
            className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4"
          >
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Provider</label>
              <select
                {...apiKeyForm.register('provider')}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                <option value="openai">🟢 OpenAI (GPT-4o)</option>
                <option value="anthropic">🟠 Anthropic (Claude)</option>
                <option value="gemini">🔵 Google (Gemini)</option>
                <option value="serper">🔍 Serper (Web Search)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">API Key</label>
              <div className="relative">
                <input
                  {...apiKeyForm.register('key')}
                  type={showKey ? 'text' : 'password'}
                  placeholder="sk-... or your API key"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowKey(!showKey)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition"
                >
                  {showKey ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {apiKeyForm.formState.errors.key && (
                <p className="text-red-400 text-xs mt-1">
                  {apiKeyForm.formState.errors.key.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={apiKeyForm.formState.isSubmitting}
              className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white px-5 py-2.5 rounded-xl text-sm font-medium transition"
            >
              {apiKeyForm.formState.isSubmitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Key className="w-4 h-4" />
              )}
              Save API Key
            </button>
          </form>

          {/* Existing Keys */}
          {user?.apiKeys && user.apiKeys.length > 0 && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <h3 className="text-sm font-semibold text-slate-300 mb-3">Saved Keys</h3>
              <div className="space-y-2">
                {user.apiKeys.map((k, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between py-2 border-b border-slate-800 last:border-0"
                  >
                    <span className="text-sm text-slate-300 capitalize">{k.provider}</span>
                    <span className="text-xs text-slate-500 font-mono">{k.key}</span>
                    <span className="text-xs text-green-400">Active</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
