import { mkdirSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ConfigManager } from "../config/manager.js";
import type { Solution, MathCategory } from "../types/problem.js";

interface ContextEntry {
  query: string;
  summary: string;
  timestamp: number;
}

interface PatternEntry {
  name: string;
  category: MathCategory;
  frequency: number;
  first_seen: number;
  last_seen: number;
  related_patterns: string[];
}

export class DataCache {
  private baseDir: string;
  private solutionsDir: string;
  private contextFile: string;
  private patternsFile: string;
  private knowledgeFile: string;
  private static instance: DataCache | null = null;

  private constructor() {
    const config = ConfigManager.getInstance();
    this.baseDir = config.psDir;
    this.solutionsDir = join(this.baseDir, "solutions");
    this.contextFile = join(this.baseDir, "context.json");
    this.patternsFile = join(this.baseDir, "patterns.json");
    this.knowledgeFile = join(this.baseDir, "knowledge.json");
    this.ensureDirs();
  }

  static getInstance(): DataCache {
    if (!DataCache.instance) {
      DataCache.instance = new DataCache();
    }
    return DataCache.instance;
  }

  private ensureDirs(): void {
    for (const dir of [this.baseDir, this.solutionsDir]) {
      if (!existsSync(dir)) {
        mkdirSync(dir, { recursive: true, mode: 0o700 });
      }
    }
  }

  private readJson<T>(path: string, fallback: T): T {
    try {
      if (existsSync(path)) {
        return JSON.parse(readFileSync(path, "utf-8"));
      }
    } catch {
      // corrupted file, return fallback
    }
    return fallback;
  }

  private writeJson(path: string, data: unknown): void {
    writeFileSync(path, JSON.stringify(data, null, 2), { mode: 0o600 });
  }

  storeSolution(problemId: string, solution: Solution): void {
    const safeName = problemId.replace(/[^a-zA-Z0-9_-]/g, "_");
    const filePath = join(this.solutionsDir, `${safeName}.json`);
    this.writeJson(filePath, solution);

    const index = this.readJson<Record<string, string>>(join(this.solutionsDir, "_index.json"), {});
    index[problemId] = filePath;
    this.writeJson(join(this.solutionsDir, "_index.json"), index);
  }

  getSolution(problemId: string): Solution | null {
    const safeName = problemId.replace(/[^a-zA-Z0-9_-]/g, "_");
    const filePath = join(this.solutionsDir, `${safeName}.json`);
    return this.readJson<Solution | null>(filePath, null);
  }

  storeContext(entry: ContextEntry): void {
    const contexts = this.readJson<ContextEntry[]>(this.contextFile, []);
    contexts.push(entry);
    const trimmed = contexts.slice(-100);
    this.writeJson(this.contextFile, trimmed);
  }

  getRecentContext(limit: number): ContextEntry[] {
    const contexts = this.readJson<ContextEntry[]>(this.contextFile, []);
    return contexts.slice(-limit);
  }

  storePatterns(patterns: PatternEntry[]): void {
    this.writeJson(this.patternsFile, patterns);
  }

  getPatterns(): PatternEntry[] {
    return this.readJson<PatternEntry[]>(this.patternsFile, []);
  }

  storeKnowledge(key: string, value: unknown): void {
    const knowledge = this.readJson<Record<string, unknown>>(this.knowledgeFile, {});
    knowledge[key] = { value, stored_at: Date.now() };
    this.writeJson(this.knowledgeFile, knowledge);
  }

  getKnowledge(key: string): unknown | null {
    const knowledge = this.readJson<Record<string, { value: unknown }>>(this.knowledgeFile, {});
    return knowledge[key]?.value ?? null;
  }

  getStats(): { solutions: number; patterns: number; contextEntries: number } {
    const index = this.readJson<Record<string, string>>(join(this.solutionsDir, "_index.json"), {});
    const patterns = this.getPatterns();
    const contexts = this.readJson<unknown[]>(this.contextFile, []);
    return {
      solutions: Object.keys(index).length,
      patterns: patterns.length,
      contextEntries: contexts.length,
    };
  }

  clear(): void {
    this.writeJson(this.contextFile, []);
    this.writeJson(this.patternsFile, []);
    this.writeJson(this.knowledgeFile, {});
    this.writeJson(join(this.solutionsDir, "_index.json"), {});
  }
}
