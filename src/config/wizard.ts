import { ConfigManager } from "./manager.js";
import { theme } from "../theme/index.js";

import enquirer from "enquirer";
const { prompt } = enquirer as unknown as { prompt: <T extends Record<string, unknown>>(questions: unknown) => Promise<T> };

export async function runConfigWizard(isReconfigure = false): Promise<void> {
  const config = ConfigManager.getInstance();

  console.log();
  console.log(theme.banner("Configuration Wizard"));
  console.log();

  if (isReconfigure) {
    console.log(theme.info("Current configuration:"));
    const current = config.getAll();
    for (const [key, value] of Object.entries(current)) {
      if (key === "configured") continue;
      console.log(theme.dim(`  ${key}: `) + theme.value(String(value)));
    }
    console.log();
  }

  const answers: Record<string, string> = await prompt([
    {
      type: "password",
      name: "api_key",
      message: theme.promptLabel("Ollama Cloud API Key"),
      validate: (v: string) => v.length > 0 || "API key is required",
    },
    {
      type: "input",
      name: "base_url",
      message: theme.promptLabel("Ollama Cloud Base URL"),
      initial: config.get("ollama_base_url"),
    },
    {
      type: "input",
      name: "model",
      message: theme.promptLabel("Model identifier"),
      initial: config.get("model"),
    },
    {
      type: "select",
      name: "reasoning_depth",
      message: theme.promptLabel("Reasoning depth"),
      choices: ["standard", "deep", "exhaustive"],
      initial: config.get("reasoning_depth") === "deep" ? 1 : 0,
    },
    {
      type: "select",
      name: "theme",
      message: theme.promptLabel("Color theme"),
      choices: ["default", "minimal", "vibrant"],
      initial: 0,
    },
  ]);

  config.setApiKey(answers.api_key);
  config.set("ollama_base_url", answers.base_url);
  config.set("model", answers.model);
  config.set("reasoning_depth", answers.reasoning_depth as "standard" | "deep" | "exhaustive");
  config.set("theme", answers.theme as "default" | "minimal" | "vibrant");
  config.markConfigured();

  console.log();
  console.log(theme.success("Configuration saved securely to ~/.ps/"));
  console.log(theme.dim("  API key encrypted with AES-256-GCM"));
  console.log();
}
