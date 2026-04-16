import type { MathCategory } from "../types/problem.js";
import { DataCache } from "../cache/data-cache.js";

interface PatternEntry {
  name: string;
  category: MathCategory;
  frequency: number;
  first_seen: number;
  last_seen: number;
  related_patterns: string[];
}

interface PatternSignature {
  keywords: string[];
  category: MathCategory;
  pattern: string;
  confidence: number;
}

const KNOWN_SIGNATURES: PatternSignature[] = [
  { keywords: ["quadratic", "ax²", "roots", "discriminant"], category: "algebra", pattern: "quadratic_equation", confidence: 0.9 },
  { keywords: ["system", "equations", "simultaneous", "linear system"], category: "linear_algebra", pattern: "linear_system", confidence: 0.85 },
  { keywords: ["derivative", "differentiate", "rate of change", "slope"], category: "calculus", pattern: "differentiation", confidence: 0.9 },
  { keywords: ["integral", "integrate", "area under", "antiderivative"], category: "calculus", pattern: "integration", confidence: 0.9 },
  { keywords: ["limit", "approaches", "tends to", "lim"], category: "calculus", pattern: "limits", confidence: 0.85 },
  { keywords: ["probability", "chance", "likelihood", "odds"], category: "probability", pattern: "probability_calc", confidence: 0.85 },
  { keywords: ["triangle", "angle", "sides", "hypotenuse"], category: "geometry", pattern: "triangle_problem", confidence: 0.8 },
  { keywords: ["sin", "cos", "tan", "trigonometric"], category: "trigonometry", pattern: "trig_identity", confidence: 0.85 },
  { keywords: ["matrix", "determinant", "eigenvalue", "rank"], category: "linear_algebra", pattern: "matrix_operation", confidence: 0.9 },
  { keywords: ["sequence", "series", "sum", "nth term"], category: "algebra", pattern: "series_sequence", confidence: 0.8 },
  { keywords: ["permutation", "combination", "choose", "arrange"], category: "combinatorics", pattern: "counting", confidence: 0.85 },
  { keywords: ["prime", "divisor", "modular", "congruence"], category: "number_theory", pattern: "number_theory", confidence: 0.85 },
  { keywords: ["differential equation", "dy/dx", "ode", "pde"], category: "differential_equations", pattern: "diff_eq", confidence: 0.9 },
  { keywords: ["optimize", "maximum", "minimum", "extrema"], category: "calculus", pattern: "optimization", confidence: 0.85 },
  { keywords: ["mean", "variance", "standard deviation", "distribution"], category: "statistics", pattern: "statistical_analysis", confidence: 0.8 },
  { keywords: ["graph", "vertex", "edge", "path", "tree"], category: "discrete_math", pattern: "graph_theory", confidence: 0.85 },
  { keywords: ["circle", "radius", "circumference", "arc"], category: "geometry", pattern: "circle_problem", confidence: 0.85 },
  { keywords: ["polynomial", "degree", "coefficient", "factor"], category: "algebra", pattern: "polynomial_ops", confidence: 0.8 },
  { keywords: ["logarithm", "log", "ln", "exponential"], category: "algebra", pattern: "logarithmic", confidence: 0.85 },
  { keywords: ["vector", "cross product", "dot product", "magnitude"], category: "linear_algebra", pattern: "vector_ops", confidence: 0.85 },
];

export class PatternsMapper {
  private patterns: Map<string, PatternEntry> = new Map();
  private cache: DataCache;
  private static instance: PatternsMapper | null = null;

  private constructor() {
    this.cache = DataCache.getInstance();
    this.loadFromCache();
  }

  static getInstance(): PatternsMapper {
    if (!PatternsMapper.instance) {
      PatternsMapper.instance = new PatternsMapper();
    }
    return PatternsMapper.instance;
  }

  private loadFromCache(): void {
    const stored = this.cache.getPatterns();
    for (const entry of stored) {
      this.patterns.set(entry.name, entry);
    }
  }

  private persist(): void {
    this.cache.storePatterns([...this.patterns.values()]);
  }

  detect(text: string): PatternSignature[] {
    const lower = text.toLowerCase();
    const matches: PatternSignature[] = [];

    for (const sig of KNOWN_SIGNATURES) {
      const hitCount = sig.keywords.filter((kw) => lower.includes(kw)).length;
      if (hitCount >= 2 || (hitCount === 1 && sig.confidence >= 0.9)) {
        const adjusted = { ...sig, confidence: sig.confidence * (hitCount / sig.keywords.length) };
        matches.push(adjusted);
      }
    }

    const learnedPatterns = [...this.patterns.values()];
    for (const lp of learnedPatterns) {
      if (lower.includes(lp.name.toLowerCase())) {
        matches.push({
          keywords: [lp.name],
          category: lp.category,
          pattern: lp.name,
          confidence: Math.min(0.6 + lp.frequency * 0.05, 0.95),
        });
      }
    }

    return matches.sort((a, b) => b.confidence - a.confidence);
  }

  categorize(text: string): MathCategory {
    const detected = this.detect(text);
    if (detected.length > 0) {
      return detected[0].category;
    }
    return "general";
  }

  record(patternName: string, category: MathCategory): void {
    const existing = this.patterns.get(patternName);
    if (existing) {
      existing.frequency++;
      existing.last_seen = Date.now();
    } else {
      this.patterns.set(patternName, {
        name: patternName,
        category,
        frequency: 1,
        first_seen: Date.now(),
        last_seen: Date.now(),
        related_patterns: [],
      });
    }
    this.persist();
  }

  linkPatterns(a: string, b: string): void {
    const pa = this.patterns.get(a);
    const pb = this.patterns.get(b);
    if (pa && pb) {
      if (!pa.related_patterns.includes(b)) pa.related_patterns.push(b);
      if (!pb.related_patterns.includes(a)) pb.related_patterns.push(a);
      this.persist();
    }
  }

  getSummary(): string {
    const entries = [...this.patterns.values()].sort((a, b) => b.frequency - a.frequency).slice(0, 20);
    if (entries.length === 0) return "";
    return entries.map((e) => `- ${e.name} (${e.category}, seen ${e.frequency}x)`).join("\n");
  }

  getFrequentPatterns(limit = 10): PatternEntry[] {
    return [...this.patterns.values()]
      .sort((a, b) => b.frequency - a.frequency)
      .slice(0, limit);
  }
}
