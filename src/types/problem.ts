export interface Problem {
  id: string;
  title: string;
  description: string;
  category: MathCategory;
  difficulty: Difficulty;
  constraints?: string[];
  variables?: Record<string, string>;
  expected_format?: string;
  hints?: string[];
}

export interface ProblemFile {
  version: "1.0";
  metadata: {
    author?: string;
    created_at?: string;
    tags?: string[];
  };
  problems: Problem[];
}

export interface Solution {
  problem_id: string;
  title: string;
  status: "solved" | "partial" | "unsolved" | "error";
  approach: string;
  reasoning: string[];
  steps: SolutionStep[];
  final_answer: string;
  confidence: number;
  formulae_used: string[];
  patterns_detected: string[];
  computed_at: string;
  duration_ms: number;
}

export interface SolutionFile {
  version: "1.0";
  metadata: {
    solver: string;
    model: string;
    computed_at: string;
    total_duration_ms: number;
  };
  solutions: Solution[];
}

export interface SolutionStep {
  step: number;
  action: string;
  expression?: string;
  result?: string;
  reasoning?: string;
}

export type MathCategory =
  | "algebra"
  | "calculus"
  | "geometry"
  | "trigonometry"
  | "statistics"
  | "probability"
  | "number_theory"
  | "combinatorics"
  | "linear_algebra"
  | "differential_equations"
  | "discrete_math"
  | "general";

export type Difficulty =
  | "elementary"
  | "intermediate"
  | "advanced"
  | "competition"
  | "research";

export type StackDirection = "vertical" | "horizontal";

export interface StackEntry {
  problem: Problem;
  priority: number;
  dependencies: string[];
  status: "queued" | "in_progress" | "solved" | "blocked";
  solution?: Solution;
}
