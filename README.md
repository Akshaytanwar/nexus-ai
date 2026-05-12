<div align="center">

<br/>

<img src="https://img.shields.io/badge/NexusAI-Production%20Ready-7c3aed?style=for-the-badge&logo=openai&logoColor=white" alt="NexusAI"/>

# NexusAI — Intelligent AI Agent Platform

**A production-grade, full-stack AI Agent SaaS built from scratch with multi-model LLM support, autonomous agents, RAG pipelines, streaming responses, and enterprise-level architecture.**

<br/>

[![Next.js](https://img.shields.io/badge/Next.js-16.2-black?logo=next.js&logoColor=white)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178c6?logo=typescript&logoColor=white)](https://typescriptlang.org)
[![Node.js](https://img.shields.io/badge/Node.js-20-339933?logo=node.js&logoColor=white)](https://nodejs.org)
[![Express](https://img.shields.io/badge/Express-4.21-000000?logo=express&logoColor=white)](https://expressjs.com)
[![MongoDB](https://img.shields.io/badge/MongoDB-7.0-47a248?logo=mongodb&logoColor=white)](https://mongodb.com)
[![LangChain](https://img.shields.io/badge/LangChain-1.4-1c3c3c?logo=chainlink&logoColor=white)](https://langchain.com)
[![OpenAI](https://img.shields.io/badge/OpenAI-GPT--4o-412991?logo=openai&logoColor=white)](https://openai.com)
[![Anthropic](https://img.shields.io/badge/Anthropic-Claude-d4a843?logo=anthropic&logoColor=white)](https://anthropic.com)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ed?logo=docker&logoColor=white)](https://docker.com)
[![License](https://img.shields.io/badge/License-MIT-green)](LICENSE)
[![CI/CD](https://img.shields.io/badge/CI%2FCD-GitHub%20Actions-2088ff?logo=github-actions&logoColor=white)](.github/workflows/ci.yml)

<br/>

[🚀 Live Demo](https://nexusai-demo.vercel.app) &nbsp;·&nbsp;
[📖 Documentation](#documentation) &nbsp;·&nbsp;
[🐛 Report Bug](../../issues) &nbsp;·&nbsp;
[✨ Request Feature](../../issues)

<br/>

</div>

---

## 📋 Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [AI Capabilities](#ai-capabilities)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [API Reference](#api-reference)
- [Deployment](#deployment)
- [Project Structure](#project-structure)
- [Contributing](#contributing)

---

## Overview

NexusAI is a **production-ready AI Agent platform** that combines the power of multiple LLMs (GPT-4o, Claude Sonnet, Gemini Pro) with autonomous agents, document intelligence, and real-time streaming — all under a single unified SaaS interface.

Built with a strict separation of concerns across a **Next.js 16 frontend**, **Express.js TypeScript backend**, **MongoDB database**, and **ChromaDB vector store**, the platform implements industry-standard patterns including:

- **ReAct (Reasoning + Acting)** agent loop for multi-step autonomous task execution
- **RAG (Retrieval-Augmented Generation)** with per-user isolated vector collections
- **Server-Sent Events (SSE)** for real-time token streaming
- **JWT-based authentication** with encrypted API key storage
- **Multi-model routing** that dynamically selects the right AI provider

> Built to demonstrate real-world AI engineering skills for roles in AI Engineering, Full Stack AI Development, and Solution Architecture.

---

## Key Features

### 🤖 AI & Agent Capabilities
| Feature | Description | Technology |
|---------|-------------|------------|
| **Multi-Model Chat** | Switch between GPT-4o, Claude Sonnet/Opus, Gemini Pro mid-conversation | OpenAI SDK · Anthropic SDK |
| **Streaming Responses** | Real-time token-by-token output via Server-Sent Events | Express SSE · AsyncGenerator |
| **ReAct Agents** | Autonomous Thought→Action→Observation loops with full step visibility | Custom ReAct Engine |
| **Research Agent** | Web search, source synthesis, citation with up to 8 iterations | Serper.dev API |
| **Code Agent** | Production code generation, review, and debugging | Claude Sonnet |
| **Document Agent** | PDF/doc Q&A grounded in your content via RAG | ChromaDB · Embeddings |
| **Web Search** | Live internet access for real-time information | Serper.dev |
| **RAG Pipeline** | Chunked document ingestion → vector embedding → semantic retrieval → grounded answers | ChromaDB · text-embedding-3-small |
| **AI Memory** | Short-term (sliding window) + long-term (MongoDB) conversation memory | Mongoose · In-memory store |
| **Tool Calling** | Web search + calculator tools available to all agents | Custom tool registry |

### 🔐 Security & Infrastructure
| Feature | Description |
|---------|-------------|
| **JWT Auth** | Stateless auth with 7-day expiry and bcrypt-12 password hashing |
| **Rate Limiting** | Tiered limits: 100 req/15min (general), 10 req/15min (auth), 30 req/min (chat) |
| **API Key Encryption** | User-owned keys stored encrypted, last 4 chars visible only |
| **Input Sanitization** | Prompt injection protection and express-validator on all request bodies |
| **Helmet** | All OWASP-recommended security headers applied |
| **CORS** | Locked to frontend origin only |
| **Per-User Isolation** | Separate ChromaDB collection per user (`user_{userId}`) |

### 🎨 Frontend & UX
| Feature | Description |
|---------|-------------|
| **Modern Dark UI** | Glassmorphism design with purple/blue gradient aesthetic |
| **Real-Time Streaming** | Typing indicator → live chunk accumulation → finalized message |
| **Markdown Rendering** | Full GFM support with syntax-highlighted code blocks |
| **Drag & Drop Upload** | PDF/TXT/MD file upload with chunking progress |
| **Zustand State** | Optimistic updates, streaming state, conversation management |
| **Responsive** | Mobile-first layout with collapsible sidebar |
| **Dark Mode** | System-aware theme switching via next-themes |

---

## Architecture

```
┌──────────────────────────────────────────────────────────────────────┐
│                         CLIENT (Browser)                             │
│  Next.js 16 · React 19 · Zustand · Tailwind CSS · ShadCN UI         │
│                                                                      │
│  ┌──────────┐  ┌────────────┐  ┌──────────┐  ┌──────────────────┐  │
│  │ Chat UI  │  │  Agents UI │  │ Docs UI  │  │  Settings / Auth │  │
│  └──────────┘  └────────────┘  └──────────┘  └──────────────────┘  │
└──────────────────────────┬───────────────────────────────────────────┘
                           │ HTTP + SSE + WebSocket
┌──────────────────────────▼───────────────────────────────────────────┐
│                     API LAYER (Express.js)                           │
│  Helmet · CORS · JWT Auth · Rate Limiting · Winston Logger           │
│                                                                      │
│  /api/auth  ·  /api/chat (SSE)  ·  /api/agents  ·  /api/files       │
└────┬──────────────┬──────────────────┬──────────────────┬────────────┘
     │              │                  │                  │
┌────▼────┐  ┌──────▼───────┐  ┌──────▼───────┐  ┌──────▼──────────┐
│  Auth   │  │  Model Router│  │  RAG Service │  │  Agent Engine   │
│ Service │  │              │  │              │  │                 │
│ JWT·    │  │ OpenAI SDK ──┼─►│ Embeddings   │  │  ReAct Loop     │
│ bcrypt  │  │ Anthropic ───┼─►│ ChromaDB     │  │  Research Agent │
└────┬────┘  │ Gemini (soon)│  │ Retriever    │  │  Code Agent     │
     │       └──────┬───────┘  └──────┬───────┘  │  Document Agent │
     │              │                 │           └──────┬──────────┘
┌────▼──────────────▼─────────────────▼─────────────────▼────────────┐
│                         DATA LAYER                                   │
│                                                                      │
│  ┌────────────────────┐           ┌────────────────────────┐        │
│  │  MongoDB (Mongoose) │           │  ChromaDB Vector Store  │        │
│  │  Users · Convos    │           │  user_{id} collections  │        │
│  │  Messages · Keys   │           │  cosine similarity      │        │
│  └────────────────────┘           └────────────────────────┘        │
└─────────────────────────────────────────────────────────────────────┘
```

### Data Flow: Streaming Chat

```
User types message
      │
      ▼
chatStore.sendMessage()        ← Zustand action
      │ POST /api/chat
      │ stream: true
      ▼
Express SSE handler            ← chat.routes.ts
      │
      ├─ Authenticate JWT
      ├─ Load conversation + memory
      ├─ useRAG? ──► retriever.generateWithContext()
      │                  ├─ vectorStore.query()  ──► ChromaDB
      │                  └─ Build context prompt
      │
      └─ modelRouter.streamChat() ──► OpenAI / Anthropic SDK
                │
                ▼ token chunks
      SSE: {type:"chunk", content:"..."}
                │
                ▼
      Frontend AsyncGenerator consumes SSE
                │
      appendStreamChunk() ──► streamingContent (Zustand)
                │
      finalizeStream() ──► message persisted to MongoDB
```

### ReAct Agent Loop

```
Task Input
    │
    ▼
┌─────────────────────────────────────────┐
│  ITERATION i (max 4–8 per agent type)   │
│                                         │
│  1. THOUGHT: LLM reasons about task     │
│  2. ACTION:  LLM picks a tool           │
│  3. INPUT:   LLM provides tool params   │
│                                         │
│  → Execute tool (web_search / calc)     │
│  → Append OBSERVATION to message list   │
│                                         │
│  If "Final Answer:" found → EXIT        │
└─────────────────────────────────────────┘
    │
    ▼
AgentResponse {output, steps[], tokensUsed, executionTime}
```

---

## Tech Stack

### Backend
| Layer | Technology | Version | Purpose |
|-------|-----------|---------|---------|
| Runtime | Node.js | 20 LTS | JavaScript runtime |
| Framework | Express.js | 4.21 | HTTP server, routing, middleware |
| Language | TypeScript | 5.6 | Type safety throughout |
| Database | MongoDB + Mongoose | 7.0 / 8.7 | Conversations, users, messages |
| Vector DB | ChromaDB | 3.4 | Document embeddings & semantic search |
| AI Orchestration | LangChain | 1.4 | Agent tools, chains |
| OpenAI | openai SDK | 4.100 | GPT-4o, embeddings |
| Anthropic | @anthropic-ai/sdk | 0.95 | Claude models |
| Auth | jsonwebtoken + bcryptjs | 9.0 / 2.4 | JWT auth, password hashing |
| Validation | Zod + express-validator | 3.23 / 7.2 | Schema + request validation |
| Security | Helmet | 8.0 | HTTP security headers |
| Rate Limiting | express-rate-limit | 7.4 | API protection |
| WebSocket | socket.io | 4.8 | Real-time communication |
| Logging | Winston + Morgan | 3.15 / 1.10 | Structured logging |
| File Processing | Multer + pdf-parse | — | Upload & PDF text extraction |

### Frontend
| Layer | Technology | Version | Purpose |
|-------|-----------|---------|---------|
| Framework | Next.js | 16.2 | App Router, SSR, SSG |
| UI Library | React | 19.2 | Component model |
| Language | TypeScript | 5.6 | Type safety |
| Styling | Tailwind CSS | 3.4 | Utility-first CSS |
| Components | Radix UI / ShadCN | — | Accessible primitives |
| State | Zustand | 5.0 | Global state management |
| Markdown | react-markdown + remark-gfm | 9.0 / 4.0 | Render AI responses |
| Syntax | react-syntax-highlighter | 15.5 | Code block highlighting |
| Forms | react-hook-form + Zod | 7.53 / 3.23 | Validated forms |
| Notifications | Sonner | 2.0 | Toast notifications |
| Animation | Framer Motion | 12.3 | Smooth transitions |
| File Upload | react-dropzone | 15.0 | Drag & drop UX |
| HTTP | Axios | 1.7 | API client |

### Infrastructure
| Component | Technology | Purpose |
|-----------|-----------|---------|
| Containerization | Docker + Docker Compose | Full-stack local + prod |
| CI/CD | GitHub Actions | Lint, typecheck, build, Docker |
| Process | In-memory MongoDB fallback | Zero-config dev startup |
| Deployment | Vercel / Railway / Render | Cloud deployment targets |

---

## AI Capabilities

### Supported Models
| Model | Provider | Best For | Context |
|-------|---------|----------|---------|
| `gpt-4o` | OpenAI | Reasoning, research, analysis | 128K |
| `gpt-4o-mini` | OpenAI | Fast responses, simple tasks | 128K |
| `claude-sonnet-4-6` | Anthropic | Code generation, long documents | 200K |
| `claude-haiku-4-5` | Anthropic | Speed-optimized tasks | 200K |
| `claude-opus-4-7` | Anthropic | Complex reasoning, research | 200K |
| `gemini-1.5-pro` | Google | Multimodal, long context | 1M |

### Agent Capabilities
```
Research Agent   →  Web search → Multi-source synthesis → Cited answer  (8 steps)
Code Agent       →  Requirement analysis → Code generation → Explanation  (6 steps)
Document Agent   →  RAG retrieval → Context grounding → Source citation  (4 steps)
```

### Tool Registry
| Tool | Input | Output | Use Case |
|------|-------|--------|---------|
| `web_search` | query, numResults | Ranked URL + snippets | Real-time information |
| `calculator` | expression | Numeric result | Math & computations |
| `document_retrieval` | query | Top-K chunks + scores | RAG-grounded answers |

---

## Getting Started

### Prerequisites
- **Node.js** 20+ ([download](https://nodejs.org))
- **Git** ([download](https://git-scm.com))
- At least one AI API key:
  - [OpenAI API key](https://platform.openai.com/api-keys)
  - [Anthropic API key](https://console.anthropic.com)

> **ChromaDB** (for document RAG): Install via Docker `docker run -p 8000:8000 chromadb/chroma` or Python `pip install chromadb && chroma run`

### Quick Start (Local)

```bash
# 1. Clone the repository
git clone https://github.com/yourusername/nexus-ai.git
cd nexus-ai

# 2. Setup Backend
cd backend
npm install
cp .env.example .env
# Edit .env — add your API key (minimum: JWT_SECRET + one AI key)
```

Minimum `.env` for local dev:
```env
JWT_SECRET=any-random-string-at-least-32-characters-long
OPENAI_API_KEY=sk-...          # OR
ANTHROPIC_API_KEY=sk-ant-...   # at least one required
```

```bash
# 3. Start backend
npm run dev
# → API live at http://localhost:5000
# → In-memory MongoDB auto-starts if no local MongoDB found

# 4. Setup Frontend (new terminal)
cd ../frontend
npm install --legacy-peer-deps
cp src/.env.local.example .env.local

# 5. Start frontend
npm run dev
# → App live at http://localhost:3000
```

### Full Stack with Docker

```bash
# Starts: backend + frontend + MongoDB + ChromaDB
cd nexus-ai
cp backend/.env.example backend/.env
# Edit backend/.env with your API keys

docker-compose up --build -d

# Services:
# Frontend  → http://localhost:3000
# Backend   → http://localhost:5000
# MongoDB   → localhost:27017
# ChromaDB  → http://localhost:8000
```

---

## Environment Variables

### Backend (`backend/.env`)

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `NODE_ENV` | No | `development` | Environment |
| `PORT` | No | `5000` | API server port |
| `FRONTEND_URL` | No | `http://localhost:3000` | CORS origin |
| `MONGODB_URI` | No | `mongodb://localhost:27017/nexusai` | MongoDB connection (auto in-memory if unavailable) |
| `JWT_SECRET` | **Yes** | — | Min 32 chars. Generate: `openssl rand -hex 64` |
| `JWT_EXPIRES_IN` | No | `7d` | Token expiry |
| `OPENAI_API_KEY` | One required | — | OpenAI API key |
| `ANTHROPIC_API_KEY` | One required | — | Anthropic API key |
| `GEMINI_API_KEY` | No | — | Google Gemini key |
| `SERPER_API_KEY` | No | — | Web search ([serper.dev](https://serper.dev) — free 2500/mo) |
| `CHROMA_URL` | No | `http://localhost:8000` | ChromaDB endpoint |
| `MAX_FILE_SIZE_MB` | No | `10` | Upload size limit |
| `RATE_LIMIT_MAX` | No | `100` | Requests per window |

### Frontend (`frontend/.env.local`)

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `NEXT_PUBLIC_API_URL` | **Yes** | `http://localhost:5000/api` | Backend API URL |

---

## API Reference

### Authentication
```
POST   /api/auth/register     Register new user
POST   /api/auth/login        Login → JWT token
GET    /api/auth/me           Get current user profile
PUT    /api/auth/preferences  Update model/theme preferences
PUT    /api/auth/api-keys     Save encrypted API keys
```

### Chat (supports streaming SSE)
```
POST   /api/chat              Send message
                              Body: {message, stream?, useRAG?, model?, conversationId?}
                              SSE events: {type:"start"|"chunk"|"done"|"error"}

GET    /api/chat/conversations          List conversations (paginated)
GET    /api/chat/conversations/:id      Get full conversation + messages
DELETE /api/chat/conversations/:id      Delete conversation
```

### Agents
```
POST   /api/agents/run        Run autonomous agent
                              Body: {task, agentType:"research"|"code"|"document", model?}
                              Response: {output, steps[], tokensUsed, executionTime}

GET    /api/agents/types      List available agent types
```

### Files & RAG
```
POST   /api/files/upload      Upload + index document (multipart/form-data)
GET    /api/files/stats       Get indexed document chunk count
DELETE /api/files/clear       Clear all user's indexed documents

GET    /api/health            Health check
```

### Streaming Example (curl)
```bash
curl -X POST http://localhost:5000/api/chat \
  -H "Authorization: Bearer YOUR_JWT" \
  -H "Content-Type: application/json" \
  -d '{"message":"Explain RAG in AI","stream":true}' \
  --no-buffer
```

---

## Deployment

### Frontend → Vercel

```bash
npm install -g vercel
cd frontend && vercel --prod

# Set in Vercel dashboard:
# NEXT_PUBLIC_API_URL = https://your-backend.railway.app/api
```

### Backend → Railway

```bash
npm install -g @railway/cli
cd backend
railway init && railway up

# Set env vars in Railway dashboard
# Add MongoDB (Railway plugin) or use MongoDB Atlas
```

### Backend → Render

1. Create **Web Service** → connect GitHub repo
2. Root directory: `backend`
3. Build: `npm ci && npm run build`
4. Start: `npm start`
5. Add all environment variables

### VPS (Ubuntu) with Docker

```bash
# Install Docker
curl -fsSL https://get.docker.com | sh
git clone https://github.com/yourusername/nexus-ai.git
cd nexus-ai
cp backend/.env.example backend/.env
nano backend/.env    # Add your keys

docker-compose up -d --build
```

### MongoDB Atlas (Production DB)

```env
# Replace localhost MongoDB with Atlas free tier:
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/nexusai
```

---

## Project Structure

```
nexus-ai/
│
├── 📁 backend/                       Express.js + TypeScript API
│   ├── src/
│   │   ├── 🤖 agents/                AI agent implementations
│   │   │   ├── base-agent.ts         ReAct loop engine
│   │   │   ├── research-agent.ts     Web research (8-step, GPT-4o)
│   │   │   ├── code-agent.ts         Code gen/review (Claude Sonnet)
│   │   │   └── document-agent.ts     RAG document Q&A
│   │   │
│   │   ├── 📡 api/routes/            Express route handlers
│   │   │   ├── auth.routes.ts        Register, login, preferences
│   │   │   ├── chat.routes.ts        SSE streaming chat
│   │   │   ├── agent.routes.ts       Agent runner endpoint
│   │   │   └── file.routes.ts        Upload + RAG indexing
│   │   │
│   │   ├── ⚙️  config/
│   │   │   └── index.ts              Zod-validated env config
│   │   │
│   │   ├── 🔒 middleware/
│   │   │   ├── auth.middleware.ts    JWT verification
│   │   │   ├── error.middleware.ts   Global error handler
│   │   │   └── rate-limit.middleware.ts  Tiered rate limits
│   │   │
│   │   ├── 🗄️  models/               Mongoose schemas
│   │   │   ├── user.model.ts         User + API keys + preferences
│   │   │   └── conversation.model.ts Messages + metadata
│   │   │
│   │   ├── 🔧 services/
│   │   │   ├── ai/
│   │   │   │   ├── openai.service.ts      GPT-4o · streaming · embeddings
│   │   │   │   ├── claude.service.ts      Claude · streaming · tool use
│   │   │   │   └── model-router.service.ts Multi-provider router
│   │   │   │
│   │   │   ├── rag/
│   │   │   │   ├── vector-store.service.ts  ChromaDB integration
│   │   │   │   └── retriever.service.ts     Ingest · embed · retrieve · generate
│   │   │   │
│   │   │   ├── tools/
│   │   │   │   ├── web-search.tool.ts     Serper.dev web search
│   │   │   │   ├── file-reader.tool.ts    PDF/TXT extraction + chunking
│   │   │   │   └── calculator.tool.ts     Safe math evaluation
│   │   │   │
│   │   │   └── memory/
│   │   │       └── memory.service.ts      Short-term + long-term memory
│   │   │
│   │   ├── 📝 types/index.ts         All TypeScript interfaces
│   │   ├── 🛠️  utils/                 Logger + helpers
│   │   └── 🚀 server.ts              Express app entry point
│   │
│   ├── Dockerfile
│   ├── package.json
│   └── .env.example
│
├── 📁 frontend/                      Next.js 16 + TypeScript
│   ├── src/
│   │   ├── 📱 app/
│   │   │   ├── (auth)/               Login · Register
│   │   │   ├── (dashboard)/          Protected app pages
│   │   │   │   ├── chat/             Streaming AI chat
│   │   │   │   ├── agents/           Agent runner + step viewer
│   │   │   │   ├── documents/        Drag & drop RAG upload
│   │   │   │   ├── dashboard/        Stats + quick actions
│   │   │   │   └── settings/         API keys + preferences
│   │   │   ├── globals.css
│   │   │   └── layout.tsx
│   │   │
│   │   ├── 🧩 components/
│   │   │   ├── chat/                 MessageBubble · ChatInput · TypingIndicator
│   │   │   └── layout/              Sidebar · ThemeProvider
│   │   │
│   │   ├── 🪝 hooks/                 Custom React hooks
│   │   ├── 📚 lib/utils.ts           cn() · formatters · constants
│   │   ├── 🌐 services/api.ts        Axios client + SSE streaming generator
│   │   ├── 🏪 store/                 Zustand stores (auth · chat)
│   │   └── 📝 types/index.ts         Frontend TypeScript types
│   │
│   ├── Dockerfile
│   ├── next.config.ts
│   ├── tailwind.config.ts
│   └── postcss.config.mjs
│
├── 📁 .github/workflows/
│   └── ci.yml                        TypeCheck · Lint · Build · Docker
│
├── docker-compose.yml                Backend · Frontend · MongoDB · ChromaDB
├── .gitignore
├── .env.example
└── README.md
```

---

## Contributing

```bash
# Fork → clone → branch
git checkout -b feature/your-feature-name

# Make changes, then:
npm run type-check   # TypeScript
npm run lint         # ESLint
npm run build        # Production build

# Commit with conventional commits:
git commit -m "feat: add voice input to chat interface"
git commit -m "fix: handle ChromaDB connection timeout gracefully"
git commit -m "docs: update API reference for agent endpoints"

# Push and open PR
git push origin feature/your-feature-name
```

**Commit Convention**: `type(scope): description`
- `feat` — new feature
- `fix` — bug fix
- `docs` — documentation
- `refactor` — code change without feature/fix
- `chore` — build process, dependencies

---

## License

MIT License — see [LICENSE](LICENSE) for details.

---

<div align="center">

**Built by [Akshay Tanwar](https://linkedin.com/in/akshay-tanwar) · AI Engineer**

*If this project helped you, please ⭐ star it and share it!*

[![GitHub stars](https://img.shields.io/github/stars/yourusername/nexus-ai?style=social)](../../stargazers)

</div>
