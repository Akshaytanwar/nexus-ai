// ============================================================
// NexusAI — Web Search Tool (Serper.dev API)
// Gives AI agents real-time web access
// ============================================================

import { config } from '../../config';
import { WebSearchResult } from '../../types';
import { logger } from '../../utils/logger';

export class WebSearchTool {
  private readonly apiKey: string;
  private readonly baseUrl = 'https://google.serper.dev/search';

  constructor(apiKey?: string) {
    this.apiKey = apiKey || config.search.serperApiKey || '';
  }

  async search(
    query: string,
    numResults = 5
  ): Promise<WebSearchResult[]> {
    if (!this.apiKey) {
      logger.warn('Web search called but SERPER_API_KEY not configured');
      return this.mockResults(query);
    }

    const response = await fetch(this.baseUrl, {
      method: 'POST',
      headers: {
        'X-API-KEY': this.apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ q: query, num: numResults }),
    });

    if (!response.ok) {
      throw new Error(`Serper API error: ${response.status}`);
    }

    const data = await response.json() as { organic?: Array<{ title: string; link: string; snippet: string; position: number }> };

    return (data.organic || []).map((item) => ({
      title: item.title,
      url: item.link,
      snippet: item.snippet,
      position: item.position,
    }));
  }

  /** Format search results as readable text for the agent */
  formatResults(results: WebSearchResult[]): string {
    if (results.length === 0) return 'No search results found.';

    return results
      .map(
        (r, i) =>
          `[${i + 1}] ${r.title}\nURL: ${r.url}\n${r.snippet}`
      )
      .join('\n\n');
  }

  /** Fallback mock results when no API key is available */
  private mockResults(query: string): WebSearchResult[] {
    return [
      {
        title: `Search result for: ${query}`,
        url: 'https://example.com',
        snippet: 'Configure SERPER_API_KEY to enable real web search results.',
        position: 1,
      },
    ];
  }

  /** LangChain-compatible tool definition */
  toLangChainTool() {
    return {
      name: 'web_search',
      description:
        'Search the web for current information. Use when you need up-to-date facts, news, or information not in your training data.',
      func: async (input: string) => {
        const results = await this.search(input);
        return this.formatResults(results);
      },
    };
  }

  /** OpenAI function calling schema */
  toOpenAITool() {
    return {
      type: 'function' as const,
      function: {
        name: 'web_search',
        description: 'Search the web for current, real-time information',
        parameters: {
          type: 'object',
          properties: {
            query: {
              type: 'string',
              description: 'The search query',
            },
            numResults: {
              type: 'number',
              description: 'Number of results to return (1-10)',
              default: 5,
            },
          },
          required: ['query'],
        },
      },
    };
  }
}

export const webSearchTool = new WebSearchTool();
