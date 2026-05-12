// ============================================================
// NexusAI — Base Agent
// ReAct (Reasoning + Acting) loop with tool support
// ============================================================

import { modelRouter } from '../services/ai/model-router.service';
import { memoryService } from '../services/memory/memory.service';
import { webSearchTool } from '../services/tools/web-search.tool';
import { calculatorTool } from '../services/tools/calculator.tool';
import { logger } from '../utils/logger';
import { AgentConfig, AgentStep, AgentResponse, IMessage, AIModel } from '../types';

interface ToolMap {
  [key: string]: (input: Record<string, unknown>) => Promise<string>;
}

export class BaseAgent {
  protected config: AgentConfig;
  protected tools: ToolMap = {};

  constructor(config: AgentConfig) {
    this.config = config;
    this.registerDefaultTools();
  }

  private registerDefaultTools(): void {
    if (this.config.tools.includes('web_search')) {
      this.tools['web_search'] = async (input) => {
        const results = await webSearchTool.search(input.query as string);
        return webSearchTool.formatResults(results);
      };
    }

    if (this.config.tools.includes('calculator')) {
      this.tools['calculator'] = async (input) => {
        const result = calculatorTool.calculate(input.expression as string);
        return `Result: ${calculatorTool.formatResult(result)}`;
      };
    }
  }

  /** Register a custom tool */
  registerTool(name: string, fn: (input: Record<string, unknown>) => Promise<string>): void {
    this.tools[name] = fn;
  }

  /** Main agent execution loop (ReAct pattern) */
  async run(
    task: string,
    conversationId: string,
    userApiKeys?: { openai?: string; anthropic?: string }
  ): Promise<AgentResponse> {
    const startTime = Date.now();
    const steps: AgentStep[] = [];

    logger.info({ event: 'agent_start', agent: this.config.name, task: task.slice(0, 100) });

    // Load conversation history
    const history = memoryService.getShortTerm(conversationId);
    memoryService.addToShortTerm(conversationId, 'user', task);

    const systemPrompt = this.buildSystemPrompt();
    const messages: IMessage[] = [...history, { role: 'user', content: task } as IMessage];

    let finalAnswer = '';
    let tokensUsed = 0;

    for (let i = 0; i < this.config.maxIterations; i++) {
      const step: AgentStep = { iteration: i + 1, thought: '' };

      // Get next action from LLM
      const response = await modelRouter.chat(messages, this.config.model as AIModel, {
        systemPrompt,
        userApiKeys,
      });

      tokensUsed += response.tokens;
      const rawOutput = response.content;

      // Parse ReAct output
      const parsed = this.parseReActOutput(rawOutput);
      step.thought = parsed.thought;

      if (parsed.finalAnswer) {
        step.finalAnswer = parsed.finalAnswer;
        finalAnswer = parsed.finalAnswer;
        steps.push(step);
        break;
      }

      if (parsed.action && this.tools[parsed.action]) {
        step.action = parsed.action;
        step.actionInput = parsed.actionInput;

        // Execute tool
        const observation = await this.tools[parsed.action](parsed.actionInput || {});
        step.observation = observation;

        // Add tool result to message history
        messages.push({
          role: 'assistant',
          content: rawOutput,
        } as IMessage);
        messages.push({
          role: 'user',
          content: `Observation: ${observation}`,
        } as IMessage);
      } else {
        // No valid action — treat full output as final answer
        finalAnswer = rawOutput;
        step.finalAnswer = rawOutput;
        steps.push(step);
        break;
      }

      steps.push(step);
    }

    if (!finalAnswer) {
      finalAnswer = 'I was unable to complete the task within the iteration limit.';
    }

    // Persist final answer to memory
    memoryService.addToShortTerm(conversationId, 'assistant', finalAnswer);

    const executionTime = Date.now() - startTime;

    logger.info({
      event: 'agent_complete',
      agent: this.config.name,
      iterations: steps.length,
      tokensUsed,
      executionTime,
    });

    return { output: finalAnswer, steps, tokensUsed, executionTime };
  }

  private buildSystemPrompt(): string {
    const toolDescriptions = Object.keys(this.tools)
      .map((name) => `- ${name}`)
      .join('\n');

    return `${this.config.systemPrompt}

Available tools:
${toolDescriptions || 'No tools available'}

Use the following ReAct format:
Thought: [reasoning about what to do]
Action: [tool_name]
Action Input: [JSON input for the tool]
Observation: [tool result — will be provided]
... (repeat as needed)
Final Answer: [your complete response to the user]

Always end with "Final Answer:" when you have the complete answer.`;
  }

  private parseReActOutput(output: string): {
    thought: string;
    action?: string;
    actionInput?: Record<string, unknown>;
    finalAnswer?: string;
  } {
    const thoughtMatch = output.match(/Thought:\s*(.+?)(?=Action:|Final Answer:|$)/s);
    const actionMatch = output.match(/Action:\s*(.+?)(?=Action Input:|$)/s);
    const actionInputMatch = output.match(/Action Input:\s*(.+?)(?=Observation:|$)/s);
    const finalAnswerMatch = output.match(/Final Answer:\s*(.+)$/s);

    const thought = thoughtMatch?.[1]?.trim() || output.slice(0, 200);
    const action = actionMatch?.[1]?.trim();
    const finalAnswer = finalAnswerMatch?.[1]?.trim();

    let actionInput: Record<string, unknown> | undefined;
    if (actionInputMatch?.[1]) {
      try {
        actionInput = JSON.parse(actionInputMatch[1].trim());
      } catch {
        actionInput = { input: actionInputMatch[1].trim() };
      }
    }

    return { thought, action, actionInput, finalAnswer };
  }
}
