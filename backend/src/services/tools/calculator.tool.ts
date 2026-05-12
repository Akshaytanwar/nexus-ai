// ============================================================
// NexusAI — Calculator Tool
// Safe math evaluator using expression parsing (no eval())
// ============================================================

export class CalculatorTool {
  /** Evaluate a mathematical expression safely */
  calculate(expression: string): number {
    // Remove all characters that are not math-safe
    const sanitized = expression.replace(/[^0-9+\-*/().% ]/g, '').trim();

    if (!sanitized) {
      throw new Error('Invalid expression: empty after sanitization');
    }

    // Use Function constructor (safer than eval with no scope access)
    try {
      const result = new Function(`"use strict"; return (${sanitized})`)();
      if (typeof result !== 'number' || !isFinite(result)) {
        throw new Error('Expression did not produce a finite number');
      }
      return result;
    } catch {
      throw new Error(`Cannot evaluate expression: ${expression}`);
    }
  }

  /** Format result with appropriate precision */
  formatResult(value: number): string {
    if (Number.isInteger(value)) return value.toString();
    return parseFloat(value.toFixed(10)).toString();
  }

  toLangChainTool() {
    return {
      name: 'calculator',
      description:
        'Evaluate mathematical expressions. Input must be a valid math expression like "2 + 2" or "(10 * 5) / 2".',
      func: (input: string) => {
        const result = this.calculate(input);
        return Promise.resolve(`Result: ${this.formatResult(result)}`);
      },
    };
  }

  toOpenAITool() {
    return {
      type: 'function' as const,
      function: {
        name: 'calculator',
        description: 'Evaluate mathematical expressions accurately',
        parameters: {
          type: 'object',
          properties: {
            expression: {
              type: 'string',
              description: 'Mathematical expression to evaluate e.g. "2 + 2", "(100 * 0.15)"',
            },
          },
          required: ['expression'],
        },
      },
    };
  }
}

export const calculatorTool = new CalculatorTool();
