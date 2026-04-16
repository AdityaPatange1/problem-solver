#!/usr/bin/env node

import { Command } from "commander";
import { ConfigManager } from "./config/manager.js";
import { runConfigWizard } from "./config/wizard.js";
import { InteractiveChat } from "./io/interactive.js";
import { BulkProcessor } from "./bulk/processor.js";
import { theme } from "./theme/index.js";
import type { StackDirection } from "./types/problem.js";

const program = new Command();

program
  .name("problem-solver")
  .description(
    "An advanced AGI to solve mathematical problems using advanced reasoning, thinking, communication and medium-based transmission."
  )
  .version("1.0.0")
  .helpOption("-h, --help", "Display help for command")
  .configureHelp({ showGlobalOptions: false });

program
  .command("interactive")
  .alias("i")
  .description("Start an interactive chat session to solve math problems")
  .action(async () => {
    await ensureConfigured();
    const chat = new InteractiveChat();
    await chat.start();
  });

program
  .option("--interactive", "Start interactive chat mode")
  .option("--file <path>", "Input problem file (JSON)")
  .option("--output <path>", "Output solution file (JSON)")
  .option("--direction <dir>", "Stack solving direction: vertical or horizontal", "vertical")
  .option("--configure", "Run configuration wizard");

program
  .command("configure")
  .alias("config")
  .description("Run the configuration wizard")
  .action(async () => {
    await runConfigWizard(true);
  });

program
  .command("solve")
  .description("Solve problems from a file")
  .requiredOption("-f, --file <path>", "Input problem file (JSON)")
  .requiredOption("-o, --output <path>", "Output solution file (JSON)")
  .option("-d, --direction <dir>", "Stack direction: vertical or horizontal", "vertical")
  .action(async (opts) => {
    await ensureConfigured();
    const processor = new BulkProcessor();
    await processor.process(opts.file, opts.output, opts.direction as StackDirection);
  });

program
  .command("formulae")
  .alias("formulas")
  .description("List available mathematical formulae")
  .option("-c, --category <cat>", "Filter by category")
  .action(async (opts) => {
    const { FormulaStore } = await import("./store/formulae.js");
    const store = FormulaStore.getInstance();
    const formulae = opts.category
      ? store.getByCategory(opts.category)
      : store.getAll();

    console.log();
    console.log(theme.heading(`  Mathematical Formulae${opts.category ? ` — ${opts.category}` : ""}`));
    console.log(theme.separator());
    console.log();

    for (const f of formulae) {
      console.log(`  ${theme.categoryBadge(f.category)} ${theme.bold(f.name)}`);
      console.log(`    ${theme.formula(f.expression)}`);
      console.log(`    ${theme.dim(f.description)}`);
      console.log();
    }

    console.log(theme.dim(`  ${formulae.length} formulae listed.`));
    console.log(theme.dim(`  Categories: ${store.getCategories().join(", ")}`));
    console.log();
  });

program
  .command("stats")
  .description("Show cache and learning statistics")
  .action(async () => {
    const { DataCache } = await import("./cache/data-cache.js");
    const { PatternsMapper } = await import("./patterns/mapper.js");
    const cache = DataCache.getInstance();
    const mapper = PatternsMapper.getInstance();
    const stats = cache.getStats();
    const patterns = mapper.getFrequentPatterns(5);

    console.log();
    console.log(theme.banner("Problem Solver — Statistics"));
    console.log();
    console.log(`  ${theme.label("Solutions cached:")}  ${theme.value(String(stats.solutions))}`);
    console.log(`  ${theme.label("Patterns learned:")}  ${theme.value(String(stats.patterns))}`);
    console.log(`  ${theme.label("Context entries: ")}  ${theme.value(String(stats.contextEntries))}`);

    if (patterns.length > 0) {
      console.log();
      console.log(theme.heading("  Top Patterns"));
      for (const p of patterns) {
        console.log(
          `    ${theme.categoryBadge(p.category)} ${theme.bold(p.name)} ` +
            theme.dim(`(${p.frequency}x)`)
        );
      }
    }
    console.log();
  });

async function handleTopLevelFlags(): Promise<boolean> {
  const opts = program.opts();

  if (opts.configure) {
    await runConfigWizard(true);
    return true;
  }

  if (opts.interactive) {
    await ensureConfigured();
    const chat = new InteractiveChat();
    await chat.start();
    return true;
  }

  if (opts.file && opts.output) {
    await ensureConfigured();
    const processor = new BulkProcessor();
    await processor.process(opts.file, opts.output, opts.direction as StackDirection);
    return true;
  }

  return false;
}

async function ensureConfigured(): Promise<void> {
  const config = ConfigManager.getInstance();
  if (!config.isConfigured()) {
    console.log();
    console.log(theme.warning("First-time setup required. Let's configure Problem Solver."));
    await runConfigWizard(false);
  }
}

function showWelcome(): void {
  console.log();
  console.log(theme.logo());
  console.log();
  console.log(theme.info("Usage:"));
  console.log(theme.step(1, "npx problem-solver --interactive                         Start interactive chat"));
  console.log(theme.step(2, "npx problem-solver --file in.json --output out.json      Solve from file"));
  console.log(theme.step(3, "npx problem-solver --configure                           Configure settings"));
  console.log(theme.step(4, "npx problem-solver formulae                              List all formulae"));
  console.log(theme.step(5, "npx problem-solver stats                                 Show statistics"));
  console.log();
  console.log(theme.dim("  Run with --help for all options."));
  console.log();
}

async function main(): Promise<void> {
  const argv = process.argv.slice(2);

  if (argv.length === 0) {
    showWelcome();
    return;
  }

  program.exitOverride();

  try {
    program.parse();
  } catch {
    // Commander throws on missing subcommand — we handle it ourselves
  }

  const hasSubcommand = program.args.length > 0;
  if (!hasSubcommand) {
    const handled = await handleTopLevelFlags();
    if (!handled) {
      showWelcome();
    }
  }
}

main().catch((err) => {
  console.error(theme.errorBox(err instanceof Error ? err.message : String(err)));
  process.exit(1);
});
