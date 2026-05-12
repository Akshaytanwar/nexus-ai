import Link from 'next/link';
import {
  ArrowRight, Bot, Brain, FileText, Globe,
  Shield, Zap, Sparkles, ChevronRight, Star,
  Code2, MessageSquare, Cpu
} from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white overflow-x-hidden">

      {/* ── Gradient orbs ── */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full bg-purple-600/20 blur-[120px]" />
        <div className="absolute top-[30%] right-[-10%] w-[500px] h-[500px] rounded-full bg-blue-600/15 blur-[120px]" />
        <div className="absolute bottom-[-10%] left-[30%] w-[400px] h-[400px] rounded-full bg-pink-600/10 blur-[100px]" />
      </div>

      {/* ── Navbar ── */}
      <nav className="relative z-10 flex items-center justify-between px-6 py-5 max-w-7xl mx-auto">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center shadow-lg shadow-purple-500/30">
            <Bot className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-xl tracking-tight">
            Nexus<span className="text-purple-400">AI</span>
          </span>
        </div>

        <div className="hidden md:flex items-center gap-8 text-sm text-slate-400">
          {['Features', 'Agents', 'Docs', 'Pricing'].map((item) => (
            <a key={item} href="#" className="hover:text-white transition-colors">{item}</a>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="text-slate-400 hover:text-white transition-colors text-sm px-4 py-2"
          >
            Sign In
          </Link>
          <Link
            href="/register"
            className="relative inline-flex items-center gap-2 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white text-sm font-medium px-5 py-2.5 rounded-xl transition-all shadow-lg shadow-purple-500/25 hover:shadow-purple-500/40 hover:scale-105"
          >
            Get Started
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="relative z-10 text-center pt-20 pb-16 px-6 max-w-5xl mx-auto">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 bg-purple-500/10 border border-purple-500/20 rounded-full px-4 py-1.5 text-sm text-purple-300 mb-8">
          <Sparkles className="w-3.5 h-3.5" />
          Powered by GPT-4o · Claude Opus · Gemini Pro
          <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
        </div>

        {/* Headline */}
        <h1 className="text-5xl md:text-7xl font-extrabold leading-[1.05] tracking-tight mb-6">
          The{' '}
          <span className="relative">
            <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent">
              Intelligent
            </span>
          </span>
          <br />
          AI Agent Platform
        </h1>

        <p className="text-lg md:text-xl text-slate-400 leading-relaxed mb-10 max-w-2xl mx-auto">
          Chat, research the web, write code, analyze documents, and automate
          workflows — all from one unified AI workspace.
        </p>

        {/* CTA Buttons */}
        <div className="flex items-center justify-center gap-4 flex-wrap mb-16">
          <Link
            href="/register"
            className="inline-flex items-center gap-2.5 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-semibold px-8 py-4 rounded-xl transition-all shadow-2xl shadow-purple-500/30 hover:shadow-purple-500/50 hover:scale-105 text-base"
          >
            <Sparkles className="w-5 h-5" />
            Start for Free
            <ArrowRight className="w-5 h-5" />
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 border border-white/10 hover:border-white/20 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white font-medium px-8 py-4 rounded-xl transition-all text-base backdrop-blur-sm"
          >
            Sign In
          </Link>
        </div>

        {/* Social proof */}
        <div className="flex items-center justify-center gap-6 text-sm text-slate-500">
          <div className="flex -space-x-2">
            {['A', 'B', 'C', 'D', 'E'].map((l) => (
              <div
                key={l}
                className="w-7 h-7 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 border-2 border-[#0a0a0f] flex items-center justify-center text-xs font-bold text-white"
              >
                {l}
              </div>
            ))}
          </div>
          <span>
            <span className="text-white font-semibold">2,000+</span> developers building with NexusAI
          </span>
          <div className="flex items-center gap-1">
            {[1,2,3,4,5].map(i => (
              <Star key={i} className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
            ))}
            <span className="ml-1">5.0</span>
          </div>
        </div>
      </section>

      {/* ── Feature Cards ── */}
      <section className="relative z-10 px-6 pb-20 max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Everything you need to build with AI
          </h2>
          <p className="text-slate-400 text-lg max-w-xl mx-auto">
            From simple chat to autonomous agents — all in one platform.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((f, i) => (
            <div
              key={f.title}
              className="group relative bg-gradient-to-b from-white/[0.06] to-white/[0.02] border border-white/[0.08] rounded-2xl p-6 hover:border-purple-500/30 transition-all duration-300 hover:-translate-y-1 overflow-hidden"
            >
              {/* Hover glow */}
              <div className="absolute inset-0 bg-gradient-to-br from-purple-600/0 to-blue-600/0 group-hover:from-purple-600/5 group-hover:to-blue-600/5 transition-all duration-300 rounded-2xl" />

              <div
                className="relative w-12 h-12 rounded-xl flex items-center justify-center mb-5"
                style={{ background: f.iconBg }}
              >
                <f.icon className="w-6 h-6" style={{ color: f.iconColor }} />
              </div>

              <h3 className="relative text-white font-semibold text-lg mb-2">{f.title}</h3>
              <p className="relative text-slate-400 text-sm leading-relaxed">{f.description}</p>

              {/* Tag */}
              <div className="relative mt-4">
                <span
                  className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full border"
                  style={{ color: f.iconColor, borderColor: f.iconColor + '30', background: f.iconColor + '10' }}
                >
                  {f.tag}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── How It Works ── */}
      <section className="relative z-10 px-6 pb-24 max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">How it works</h2>
          <p className="text-slate-400 text-lg">Up and running in 3 steps</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {steps.map((step, i) => (
            <div key={step.title} className="relative text-center">
              {i < steps.length - 1 && (
                <div className="hidden md:block absolute top-8 left-[60%] w-[80%] h-px bg-gradient-to-r from-purple-500/50 to-transparent" />
              )}
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-600/20 to-blue-600/20 border border-purple-500/20 flex items-center justify-center mx-auto mb-4 text-2xl font-bold text-purple-400">
                {i + 1}
              </div>
              <h3 className="text-white font-semibold text-lg mb-2">{step.title}</h3>
              <p className="text-slate-400 text-sm">{step.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA Banner ── */}
      <section className="relative z-10 px-6 pb-20 max-w-4xl mx-auto">
        <div className="relative bg-gradient-to-r from-purple-900/40 to-blue-900/40 border border-purple-500/20 rounded-3xl p-10 text-center overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-600/10 to-blue-600/10" />
          <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-purple-600/20 blur-3xl" />

          <div className="relative">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Ready to build smarter?
            </h2>
            <p className="text-slate-400 text-lg mb-8 max-w-xl mx-auto">
              Join thousands of developers using NexusAI to build intelligent applications.
            </p>
            <Link
              href="/register"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-semibold px-8 py-4 rounded-xl transition-all shadow-2xl shadow-purple-500/30 hover:scale-105"
            >
              Get Started Free
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="relative z-10 border-t border-white/[0.06] px-6 py-8">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
              <Bot className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-semibold text-sm">NexusAI</span>
          </div>
          <p className="text-slate-500 text-sm">
            © 2025 NexusAI. Built with Next.js 16, TypeScript & ❤️
          </p>
          <div className="flex gap-5 text-sm text-slate-500">
            {['Privacy', 'Terms', 'GitHub'].map(l => (
              <a key={l} href="#" className="hover:text-white transition-colors">{l}</a>
            ))}
          </div>
        </div>
      </footer>

    </div>
  );
}

const features = [
  {
    icon: MessageSquare,
    title: 'Multi-Model AI Chat',
    description: 'Switch between GPT-4o, Claude Sonnet, and Gemini Pro. Streaming responses, markdown rendering, and code highlighting.',
    iconBg: 'rgba(139,92,246,0.15)',
    iconColor: '#a78bfa',
    tag: 'OpenAI · Anthropic · Google',
  },
  {
    icon: Globe,
    title: 'Real-Time Web Search',
    description: 'AI agents with live internet access. Search, read sources, and synthesize accurate answers from multiple web pages.',
    iconBg: 'rgba(59,130,246,0.15)',
    iconColor: '#60a5fa',
    tag: 'Serper · Live Data',
  },
  {
    icon: FileText,
    title: 'Document RAG',
    description: 'Upload PDFs and text files. Ask questions and get grounded answers with source citations using vector embeddings.',
    iconBg: 'rgba(34,197,94,0.15)',
    iconColor: '#4ade80',
    tag: 'ChromaDB · Embeddings',
  },
  {
    icon: Brain,
    title: 'Autonomous Agents',
    description: 'ReAct-pattern agents that reason, plan, and execute multi-step tasks. Full chain-of-thought visibility.',
    iconBg: 'rgba(236,72,153,0.15)',
    iconColor: '#f472b6',
    tag: 'ReAct · LangChain',
  },
  {
    icon: Code2,
    title: 'Code Assistant',
    description: 'Expert code generation, review, and debugging across TypeScript, Python, React, and more. Production-ready output.',
    iconBg: 'rgba(251,146,60,0.15)',
    iconColor: '#fb923c',
    tag: 'All Languages',
  },
  {
    icon: Shield,
    title: 'Enterprise Security',
    description: 'JWT auth, rate limiting, encrypted API key storage, and input sanitization. Your data never leaves your instance.',
    iconBg: 'rgba(20,184,166,0.15)',
    iconColor: '#2dd4bf',
    tag: 'JWT · Bcrypt · Helmet',
  },
];

const steps = [
  {
    title: 'Create Account',
    description: 'Register in seconds. No credit card required.',
  },
  {
    title: 'Add API Key',
    description: 'Paste your OpenAI or Anthropic key in Settings.',
  },
  {
    title: 'Start Building',
    description: 'Chat, run agents, upload docs — go live immediately.',
  },
];
