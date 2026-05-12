// ============================================================
// NexusAI — Code Agent
// Generates, reviews, and debugs code across multiple languages
// ============================================================

import { BaseAgent } from './base-agent';
import { AIModel } from '../types';

export class CodeAgent extends BaseAgent {
  constructor(model: AIModel = 'claude-sonnet-4-6') {
    super({
      type: 'code',
      name: 'CodeAgent',
      description: 'Expert code generation, review, and debugging',
      tools: ['calculator', 'web_search'],
      model,
      maxIterations: 6,
      memoryEnabled: true,
      systemPrompt: `You are an expert software engineer and coding assistant.
You specialize in:
- Writing clean, production-ready code
- Debugging and fixing issues
- Code reviews and best practices
- Architecture and design patterns
- TypeScript, Python, JavaScript, React, Node.js, FastAPI

When writing code:
- Always include proper error handling
- Add TypeScript types where applicable
- Follow SOLID principles
- Write clean, readable, commented code
- Consider edge cases and security

Format code blocks with the appropriate language identifier.
Explain your implementation choices briefly.`,
    });
  }
}
