export { OllamaEngine } from "./engine/ollama.js";
export { ConfigManager } from "./config/manager.js";
export { FormulaStore } from "./store/formulae.js";
export { PatternsMapper } from "./patterns/mapper.js";
export { DataCache } from "./cache/data-cache.js";
export { SolverStack } from "./stack/solver-stack.js";
export { BulkProcessor } from "./bulk/processor.js";
export { InteractiveChat } from "./io/interactive.js";
export { theme } from "./theme/index.js";

export type {
  Problem,
  ProblemFile,
  Solution,
  SolutionFile,
  SolutionStep,
  MathCategory,
  Difficulty,
  StackDirection,
  StackEntry,
} from "./types/problem.js";
