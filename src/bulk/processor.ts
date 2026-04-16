import { readFileSync, writeFileSync } from "node:fs";
import { SolverStack } from "../stack/solver-stack.js";
import { theme } from "../theme/index.js";
import type { ProblemFile, SolutionFile, StackDirection } from "../types/problem.js";
import { ConfigManager } from "../config/manager.js";

export class BulkProcessor {
  private stack: SolverStack;
  private config: ConfigManager;

  constructor() {
    this.stack = new SolverStack();
    this.config = ConfigManager.getInstance();
  }

  loadProblemFile(filePath: string): ProblemFile {
    try {
      const raw = readFileSync(filePath, "utf-8");
      const data: ProblemFile = JSON.parse(raw);
      this.validateProblemFile(data);
      return data;
    } catch (err) {
      if (err instanceof SyntaxError) {
        throw new Error(`Invalid JSON in problem file: ${filePath}`);
      }
      throw err;
    }
  }

  private validateProblemFile(data: ProblemFile): void {
    if (data.version !== "1.0") {
      throw new Error(`Unsupported problem file version: ${data.version}. Expected "1.0".`);
    }
    if (!Array.isArray(data.problems) || data.problems.length === 0) {
      throw new Error("Problem file must contain at least one problem in the 'problems' array.");
    }
    for (const p of data.problems) {
      if (!p.id || !p.title || !p.description) {
        throw new Error(`Problem is missing required fields (id, title, description): ${JSON.stringify(p)}`);
      }
    }
  }

  async process(
    inputPath: string,
    outputPath: string,
    direction: StackDirection = "vertical"
  ): Promise<void> {
    console.log();
    console.log(theme.banner("Bulk Problem Solver"));
    console.log();
    console.log(theme.info(`Input:  ${inputPath}`));
    console.log(theme.info(`Output: ${outputPath}`));
    console.log();

    const problemFile = this.loadProblemFile(inputPath);
    console.log(
      theme.success(`Loaded ${problemFile.problems.length} problem(s)`) +
        (problemFile.metadata.tags?.length ? theme.dim(` [${problemFile.metadata.tags.join(", ")}]`) : "")
    );

    for (const problem of problemFile.problems) {
      this.stack.push(problem);
    }

    const startTime = Date.now();
    const solutions = await this.stack.solveAll(direction);
    const totalDuration = Date.now() - startTime;

    const solutionFile: SolutionFile = {
      version: "1.0",
      metadata: {
        solver: "problem-solver",
        model: this.config.get("model"),
        computed_at: new Date().toISOString(),
        total_duration_ms: totalDuration,
      },
      solutions,
    };

    writeFileSync(outputPath, JSON.stringify(solutionFile, null, 2));

    console.log(theme.success(`Solutions written to ${outputPath}`));
    console.log(
      theme.dim(`  Total time: ${totalDuration}ms | `) +
        theme.dim(`Model: ${this.config.get("model")}`)
    );
    console.log();
  }
}
