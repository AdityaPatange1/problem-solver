import type { Problem, Solution, StackEntry, StackDirection } from "../types/problem.js";
import { OllamaEngine } from "../engine/ollama.js";
import { PatternsMapper } from "../patterns/mapper.js";
import { theme } from "../theme/index.js";
import ora from "ora";

export class SolverStack {
  private entries: StackEntry[] = [];
  private engine: OllamaEngine;
  private patternsMapper: PatternsMapper;

  constructor() {
    this.engine = new OllamaEngine();
    this.patternsMapper = PatternsMapper.getInstance();
  }

  push(problem: Problem, priority = 0, dependencies: string[] = []): void {
    this.entries.push({
      problem,
      priority,
      dependencies,
      status: "queued",
    });
  }

  private resolveOrder(direction: StackDirection): StackEntry[] {
    if (direction === "vertical") {
      return this.topologicalSort();
    }
    return [...this.entries].sort((a, b) => b.priority - a.priority);
  }

  private topologicalSort(): StackEntry[] {
    const graph = new Map<string, string[]>();
    const entryMap = new Map<string, StackEntry>();

    for (const entry of this.entries) {
      graph.set(entry.problem.id, entry.dependencies);
      entryMap.set(entry.problem.id, entry);
    }

    const visited = new Set<string>();
    const order: string[] = [];

    const visit = (id: string) => {
      if (visited.has(id)) return;
      visited.add(id);
      for (const dep of graph.get(id) || []) {
        visit(dep);
      }
      order.push(id);
    };

    for (const id of graph.keys()) {
      visit(id);
    }

    return order
      .map((id) => entryMap.get(id))
      .filter((e): e is StackEntry => e !== undefined);
  }

  async solveAll(direction: StackDirection = "vertical"): Promise<Solution[]> {
    const ordered = this.resolveOrder(direction);
    const solutions: Solution[] = [];
    const solvedIds = new Set<string>();

    console.log();
    console.log(theme.heading(`Solving ${ordered.length} problem(s) [${direction} order]`));
    console.log(theme.separator());

    for (let i = 0; i < ordered.length; i++) {
      const entry = ordered[i];
      const unmetDeps = entry.dependencies.filter((d) => !solvedIds.has(d));

      if (unmetDeps.length > 0) {
        entry.status = "blocked";
        console.log(theme.warning(`Skipping "${entry.problem.title}" — blocked by: ${unmetDeps.join(", ")}`));
        continue;
      }

      entry.status = "in_progress";
      const spinner = ora({
        text: theme.subheading(`[${i + 1}/${ordered.length}] ${entry.problem.title}`),
        spinner: "dots",
      }).start();

      try {
        const solution = await this.engine.solve(entry.problem);
        entry.solution = solution;
        entry.status = "solved";
        solvedIds.add(entry.problem.id);
        solutions.push(solution);
        spinner.succeed(
          theme.success(`${entry.problem.title}`) +
            theme.dim(` (${solution.duration_ms}ms, ${(solution.confidence * 100).toFixed(0)}% confidence)`)
        );
      } catch (err) {
        entry.status = "blocked";
        const msg = err instanceof Error ? err.message : "Unknown error";
        spinner.fail(theme.error(`${entry.problem.title}: ${msg}`));
      }
    }

    console.log(theme.separator());
    const solved = solutions.filter((s) => s.status === "solved").length;
    console.log(theme.info(`Completed: ${solved}/${ordered.length} solved`));
    console.log();

    return solutions;
  }

  getStatus(): { total: number; queued: number; solved: number; blocked: number } {
    return {
      total: this.entries.length,
      queued: this.entries.filter((e) => e.status === "queued").length,
      solved: this.entries.filter((e) => e.status === "solved").length,
      blocked: this.entries.filter((e) => e.status === "blocked").length,
    };
  }

  clear(): void {
    this.entries = [];
  }
}
