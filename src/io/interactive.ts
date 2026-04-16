import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import chalk from "chalk";
import ora from "ora";
import { OllamaEngine } from "../engine/ollama.js";
import { FormulaStore } from "../store/formulae.js";
import { PatternsMapper } from "../patterns/mapper.js";
import { DataCache } from "../cache/data-cache.js";
import { theme } from "../theme/index.js";

const COMMANDS: Record<string, string> = {
  "/help": "Show available commands",
  "/formulae [category]": "List formulae, optionally filtered by category",
  "/patterns": "Show learned patterns",
  "/stats": "Show cache statistics",
  "/clear": "Clear conversation context",
  "/exit": "Exit the chat",
};

export class InteractiveChat {
  private engine: OllamaEngine;
  private formulaStore: FormulaStore;
  private patternsMapper: PatternsMapper;
  private cache: DataCache;
  private rl: ReturnType<typeof createInterface>;

  constructor() {
    this.engine = new OllamaEngine();
    this.formulaStore = FormulaStore.getInstance();
    this.patternsMapper = PatternsMapper.getInstance();
    this.cache = DataCache.getInstance();
    this.rl = createInterface({ input: stdin, output: stdout });
  }

  async start(): Promise<void> {
    console.log();
    console.log(theme.logo());
    console.log();
    console.log(theme.info("Interactive mode — type math problems or questions"));
    console.log(theme.dim("  Type /help for commands, /exit to quit"));
    console.log(theme.separator());
    console.log();

    while (true) {
      const input = await this.rl.question(chalk.hex("#6C63FF").bold("  ▸ "));

      if (!input.trim()) continue;

      if (input.startsWith("/")) {
        const shouldContinue = await this.handleCommand(input.trim());
        if (!shouldContinue) break;
        continue;
      }

      await this.processQuery(input);
    }

    this.rl.close();
  }

  private async handleCommand(cmd: string): Promise<boolean> {
    const [command, ...args] = cmd.split(" ");

    switch (command) {
      case "/help":
        console.log();
        console.log(theme.heading("  Available Commands"));
        console.log();
        for (const [key, desc] of Object.entries(COMMANDS)) {
          console.log(`  ${theme.subheading(key.padEnd(24))} ${theme.dim(desc)}`);
        }
        console.log();
        return true;

      case "/formulae": {
        const category = args[0];
        const formulae = category
          ? this.formulaStore.getByCategory(category as any)
          : this.formulaStore.getAll();
        console.log();
        console.log(theme.heading(`  Formulae${category ? ` (${category})` : ""}`));
        console.log();
        for (const f of formulae) {
          console.log(`  ${theme.categoryBadge(f.category)} ${theme.bold(f.name)}`);
          console.log(`    ${theme.formula(f.expression)}`);
          console.log(`    ${theme.dim(f.description)}`);
          console.log();
        }
        return true;
      }

      case "/patterns": {
        const patterns = this.patternsMapper.getFrequentPatterns();
        console.log();
        if (patterns.length === 0) {
          console.log(theme.dim("  No patterns learned yet. Solve some problems first!"));
        } else {
          console.log(theme.heading("  Learned Patterns"));
          console.log();
          for (const p of patterns) {
            console.log(
              `  ${theme.categoryBadge(p.category)} ${theme.bold(p.name)} ` +
                theme.dim(`(seen ${p.frequency}x)`)
            );
          }
        }
        console.log();
        return true;
      }

      case "/stats": {
        const stats = this.cache.getStats();
        console.log();
        console.log(theme.heading("  Cache Statistics"));
        console.log(`  ${theme.label("Solutions cached:")} ${theme.value(String(stats.solutions))}`);
        console.log(`  ${theme.label("Patterns learned:")} ${theme.value(String(stats.patterns))}`);
        console.log(`  ${theme.label("Context entries: ")} ${theme.value(String(stats.contextEntries))}`);
        console.log();
        return true;
      }

      case "/clear":
        this.cache.clear();
        console.log(theme.success("Conversation context cleared"));
        console.log();
        return true;

      case "/exit":
      case "/quit":
        console.log();
        console.log(theme.cool("  Goodbye! Happy solving."));
        console.log();
        return false;

      default:
        console.log(theme.warning(`Unknown command: ${command}. Type /help for available commands.`));
        console.log();
        return true;
    }
  }

  private async processQuery(input: string): Promise<void> {
    const detected = this.patternsMapper.detect(input);
    if (detected.length > 0) {
      const top = detected[0];
      console.log(
        theme.dim(`  Pattern detected: `) +
          theme.categoryBadge(top.category) +
          theme.dim(` (${(top.confidence * 100).toFixed(0)}% match)`)
      );
    }

    console.log();
    const spinner = ora(theme.spinner.thinking).start();

    try {
      let wrotePrefix = false;
      let receivedAny = false;

      for await (const chunk of this.engine.chat(input)) {
        const text = String(chunk ?? "");
        if (text.length === 0) continue;

        if (!wrotePrefix) {
          spinner.stop();
          process.stdout.write(chalk.hex("#3CAEA3")("  "));
          wrotePrefix = true;
        }

        receivedAny = true;
        process.stdout.write(text);
      }

      if (!receivedAny) {
        spinner.fail(theme.error("Empty response"));
        console.log(theme.errorBox("No text was returned by the model."));
        console.log(theme.dim("Try re-running configuration: `npx problem-solver --configure`"));
        console.log();
        return;
      }
    } catch (err) {
      spinner.stop();
      const msg = err instanceof Error ? err.message : "Unknown error";
      console.log();
      console.log(theme.errorBox(msg));
    }

    console.log();
    console.log();
  }
}
