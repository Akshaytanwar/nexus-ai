// ============================================================
// NexusAI — Research Agent
// Autonomously searches web, reads sources, and synthesizes info
// ============================================================

import { BaseAgent } from './base-agent';
import { webSearchTool } from '../services/tools/web-search.tool';
import { AIModel } from '../types';

export class ResearchAgent extends BaseAgent {
  constructor(model: AIModel = 'gpt-4o') {
    super({
      type: 'research',
      name: 'ResearchAgent',
      description: 'Autonomous web research and information synthesis',
      tools: ['web_search', 'calculator'],
      model,
      maxIterations: 8,
      memoryEnabled: true,
      systemPrompt: `You are an expert research assistant. Your job is to:
1. Understand what information the user needs
2. Search the web for accurate, up-to-date information
3. Synthesize multiple sources into a comprehensive answer
4. Always cite your sources
5. Be objective and balanced

When researching:
- Search for multiple angles on the topic
- Cross-reference information across sources
- Distinguish between facts and opinions
- Provide a structured, well-organized response`,
    });

    // Register research-specific tool variants
    this.registerTool('web_search', async (input) => {
      const results = await webSearchTool.search(input.query as string, 8);
      return webSearchTool.formatResults(results);
    });
  }
}
