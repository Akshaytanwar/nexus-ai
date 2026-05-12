'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { api } from '@/services/api';
import { AgentRunResponse, AgentType } from '@/types';
import { AGENT_TYPES } from '@/lib/utils';
import {
  Loader2, Send, ChevronDown, ChevronUp, Clock, Cpu, CheckCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function AgentsPage() {
  const [selectedAgent, setSelectedAgent] = useState<AgentType>('research');
  const [task, setTask] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [result, setResult] = useState<AgentRunResponse | null>(null);
  const [expandedStep, setExpandedStep] = useState<number | null>(null);

  const handleRun = async () => {
    if (!task.trim()) {
      toast.error('Enter a task for the agent');
      return;
    }

    setIsRunning(true);
    setResult(null);

    try {
      const response = await api.runAgent(task, selectedAgent);
      if (response.success && response.data) {
        setResult(response.data);
        toast.success('Agent completed task!');
      } else {
        toast.error(response.error || 'Agent failed');
      }
    } catch {
      toast.error('Agent execution failed');
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 max-w-4xl mx-auto w-full">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">AI Agents</h1>
        <p className="text-slate-400 mt-1">
          Run autonomous agents that reason and act to complete complex tasks.
        </p>
      </div>

      {/* Agent Type Selector */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        {AGENT_TYPES.map((agent) => (
          <button
            key={agent.value}
            onClick={() => setSelectedAgent(agent.value as AgentType)}
            className={cn(
              'flex flex-col items-start gap-1 p-4 rounded-2xl border transition text-left',
              selectedAgent === agent.value
                ? 'bg-purple-600/20 border-purple-600/50 text-white'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-600'
            )}
          >
            <span className="text-2xl">{agent.icon}</span>
            <p className="font-semibold text-sm">{agent.label}</p>
            <p className="text-xs opacity-70">{agent.description}</p>
          </button>
        ))}
      </div>

      {/* Task Input */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 mb-4">
        <label className="block text-sm font-medium text-slate-400 mb-2">
          Task for {AGENT_TYPES.find((a) => a.value === selectedAgent)?.label}
        </label>
        <textarea
          value={task}
          onChange={(e) => setTask(e.target.value)}
          placeholder={getPlaceholder(selectedAgent)}
          rows={4}
          className="w-full bg-transparent text-white placeholder-slate-600 resize-none outline-none text-sm leading-relaxed"
        />
        <div className="flex justify-end mt-2">
          <button
            onClick={handleRun}
            disabled={isRunning || !task.trim()}
            className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-5 py-2 rounded-xl text-sm font-medium transition"
          >
            {isRunning ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Running...
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                Run Agent
              </>
            )}
          </button>
        </div>
      </div>

      {/* Result */}
      {result && (
        <div className="space-y-4">
          {/* Stats */}
          <div className="flex items-center gap-4 text-xs text-slate-400">
            <span className="flex items-center gap-1">
              <CheckCircle className="w-3.5 h-3.5 text-green-400" />
              Completed
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {(result.executionTime / 1000).toFixed(1)}s
            </span>
            <span className="flex items-center gap-1">
              <Cpu className="w-3.5 h-3.5" />
              {result.tokensUsed} tokens
            </span>
            <span>{result.steps.length} steps</span>
          </div>

          {/* Final Answer */}
          <div className="bg-slate-900 border border-slate-700 rounded-2xl p-5">
            <h3 className="text-sm font-semibold text-green-400 mb-3">Final Answer</h3>
            <div className="text-slate-200 text-sm leading-relaxed whitespace-pre-wrap">
              {result.output}
            </div>
          </div>

          {/* Agent Steps */}
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-slate-400">Agent Reasoning Steps</h3>
            {result.steps.map((step, i) => (
              <div
                key={i}
                className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden"
              >
                <button
                  onClick={() => setExpandedStep(expandedStep === i ? null : i)}
                  className="w-full flex items-center justify-between px-4 py-3 text-sm text-left hover:bg-slate-800 transition"
                >
                  <span className="text-slate-300 font-medium">
                    Step {step.iteration}: {step.action || (step.finalAnswer ? 'Final Answer' : 'Thinking...')}
                  </span>
                  {expandedStep === i ? (
                    <ChevronUp className="w-4 h-4 text-slate-500" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-500" />
                  )}
                </button>
                {expandedStep === i && (
                  <div className="px-4 pb-4 space-y-2 text-xs text-slate-400 border-t border-slate-800 pt-3">
                    <p><span className="text-purple-400">Thought:</span> {step.thought}</p>
                    {step.action && (
                      <p><span className="text-blue-400">Action:</span> {step.action}</p>
                    )}
                    {step.observation && (
                      <p><span className="text-green-400">Observation:</span> {step.observation?.slice(0, 300)}...</p>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function getPlaceholder(agentType: AgentType): string {
  const placeholders: Record<AgentType, string> = {
    research: 'e.g., Research the latest developments in AI agents and summarize key trends...',
    code: 'e.g., Write a TypeScript function that implements a binary search tree with insert, delete, and search...',
    document: 'e.g., What are the key findings in my uploaded research papers?',
    automation: 'e.g., Automate the process of...',
    chat: 'Ask anything...',
    custom: 'Describe your task...',
  };
  return placeholders[agentType] || 'Describe the task for the agent...';
}
