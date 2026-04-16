import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import { generateText, streamText } from "ai";
import { ConfigManager } from "../config/manager.js";
import { FormulaStore } from "../store/formulae.js";
import { PatternsMapper } from "../patterns/mapper.js";
import { DataCache } from "../cache/data-cache.js";
import type { Problem, Solution, SolutionStep, MathCategory } from "../types/problem.js";

export class OllamaEngine {
  private provider;
  private config: ConfigManager;
  private formulaStore: FormulaStore;
  private patternsMapper: PatternsMapper;
  private cache: DataCache;

  constructor() {
    this.config = ConfigManager.getInstance();
    this.formulaStore = FormulaStore.getInstance();
    this.patternsMapper = PatternsMapper.getInstance();
    this.cache = DataCache.getInstance();

    this.provider = createOpenAICompatible({
      name: "ollama-cloud",
      baseURL: this.config.get("ollama_base_url"),
      headers: {
        Authorization: `Bearer ${this.config.getApiKey()}`,
      },
    });
  }

  private model() {
    return this.provider.chatModel(this.config.get("model"));
  }

  private buildSystemPrompt(category?: MathCategory): string {
    const formulae = category
      ? this.formulaStore.getByCategory(category)
      : this.formulaStore.getAll();

    const formulaeContext = formulae.length > 0
      ? `\n\nAvailable formulae for reference:\n${formulae.map((f) => `- ${f.name}: ${f.expression} (${f.description})`).join("\n")}`
      : "";

    const knownPatterns = this.patternsMapper.getSummary();
    const patternContext = knownPatterns
      ? `\n\nKnown mathematical patterns:\n${knownPatterns}`
      : "";

    const depth = this.config.get("reasoning_depth");
    const depthInstruction = {
      standard: "Provide a clear, concise solution.",
      deep: "Show detailed step-by-step reasoning. Explain each transformation and why it's valid.",
      exhaustive: "Provide exhaustive reasoning: explore multiple approaches, justify each step rigorously, consider edge cases, and verify the answer.",
    }[depth];

    return `You are an advanced mathematical problem solver with expertise across all branches of mathematics.

Your task is to solve mathematical problems with precision, showing clear reasoning.

${depthInstruction}

RESPONSE FORMAT:
You must respond with valid JSON matching this exact schema:
{
  "approach": "Brief description of the solution strategy",
  "reasoning": ["Step-by-step reasoning as an array of strings"],
  "steps": [{"step": 1, "action": "description", "expression": "math expression", "result": "result", "reasoning": "why this step"}],
  "final_answer": "The definitive answer",
  "confidence": 0.95,
  "formulae_used": ["names of formulae used"],
  "patterns_detected": ["patterns recognized in the problem"]
}
${formulaeContext}${patternContext}`;
  }

  async solve(problem: Problem): Promise<Solution> {
    const startTime = Date.now();

    const cached = this.cache.getSolution(problem.id);
    if (cached) return cached;

    const systemPrompt = this.buildSystemPrompt(problem.category);

    const userPrompt = [
      `Problem: ${problem.title}`,
      `Description: ${problem.description}`,
      problem.constraints?.length ? `Constraints: ${problem.constraints.join(", ")}` : "",
      problem.variables ? `Variables: ${JSON.stringify(problem.variables)}` : "",
      problem.expected_format ? `Expected answer format: ${problem.expected_format}` : "",
      problem.hints?.length ? `Hints: ${problem.hints.join("; ")}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    const { text } = await generateText({
      model: this.model(),
      system: systemPrompt,
      prompt: userPrompt,
      maxTokens: this.config.get("max_tokens"),
      temperature: this.config.get("temperature"),
    });

    const parsed = this.parseResponse(text);
    const solution: Solution = {
      problem_id: problem.id,
      title: problem.title,
      status: parsed.final_answer ? "solved" : "partial",
      approach: parsed.approach || "Direct computation",
      reasoning: parsed.reasoning || [],
      steps: parsed.steps || [],
      final_answer: parsed.final_answer || text,
      confidence: parsed.confidence || 0.5,
      formulae_used: parsed.formulae_used || [],
      patterns_detected: parsed.patterns_detected || [],
      computed_at: new Date().toISOString(),
      duration_ms: Date.now() - startTime,
    };

    if (parsed.patterns_detected?.length) {
      for (const pattern of parsed.patterns_detected) {
        this.patternsMapper.record(pattern, problem.category);
      }
    }

    this.cache.storeSolution(problem.id, solution);
    return solution;
  }

  async *chat(message: string): AsyncGenerator<string> {
    const cachedContext = this.cache.getRecentContext(5);
    const contextPreamble = cachedContext.length > 0
      ? `Recent conversation context:\n${cachedContext.map((c) => `Q: ${c.query}\nA: ${c.summary}`).join("\n\n")}\n\n`
      : "";

    const { textStream } = streamText({
      model: this.model(),
      system: this.buildSystemPrompt(),
      prompt: contextPreamble + message,
      maxTokens: this.config.get("max_tokens"),
      temperature: this.config.get("temperature"),
    });

    let fullResponse = "";
    for await (const chunk of textStream) {
      fullResponse += chunk;
      yield chunk;
    }

    if (fullResponse.trim().length === 0) {
      throw new Error(
        "No response received from Ollama Cloud. Check your API key/base URL (run `npx problem-solver --configure`) and network connectivity."
      );
    }

    this.cache.storeContext({
      query: message,
      summary: fullResponse.slice(0, 200),
      timestamp: Date.now(),
    });
  }

  private parseResponse(text: string): Partial<Solution> {
    try {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
    } catch {
      // Fall through to return raw text
    }
    return { final_answer: text, reasoning: [text] };
  }
}
