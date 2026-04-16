import Conf from "conf";
import { createHash, createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { homedir } from "node:os";
import { join } from "node:path";
import { mkdirSync, existsSync } from "node:fs";

const PS_DIR = join(homedir(), ".ps");
const ENCRYPTION_ALGORITHM = "aes-256-gcm";

interface ConfigSchema {
  ollama_api_key: string;
  ollama_base_url: string;
  model: string;
  max_tokens: number;
  temperature: number;
  cache_enabled: boolean;
  theme: "default" | "minimal" | "vibrant";
  reasoning_depth: "standard" | "deep" | "exhaustive";
  configured: boolean;
}

function deriveKey(): Buffer {
  const machineId = `${homedir()}-problem-solver-v1`;
  return createHash("sha256").update(machineId).digest();
}

function encrypt(text: string): string {
  const key = deriveKey();
  const iv = randomBytes(16);
  const cipher = createCipheriv(ENCRYPTION_ALGORITHM, key, iv);
  let encrypted = cipher.update(text, "utf8", "hex");
  encrypted += cipher.final("hex");
  const authTag = cipher.getAuthTag().toString("hex");
  return `${iv.toString("hex")}:${authTag}:${encrypted}`;
}

function decrypt(payload: string): string {
  const key = deriveKey();
  const [ivHex, authTagHex, encrypted] = payload.split(":");
  const iv = Buffer.from(ivHex, "hex");
  const authTag = Buffer.from(authTagHex, "hex");
  const decipher = createDecipheriv(ENCRYPTION_ALGORITHM, key, iv);
  decipher.setAuthTag(authTag);
  let decrypted = decipher.update(encrypted, "hex", "utf8");
  decrypted += decipher.final("utf8");
  return decrypted;
}

export class ConfigManager {
  private store: Conf<ConfigSchema>;
  private static instance: ConfigManager | null = null;

  private constructor() {
    if (!existsSync(PS_DIR)) {
      mkdirSync(PS_DIR, { recursive: true, mode: 0o700 });
    }

    this.store = new Conf<ConfigSchema>({
      projectName: "problem-solver",
      cwd: PS_DIR,
      defaults: {
        ollama_api_key: "",
        ollama_base_url: "https://api.ollama.com/v1",
        model: "llama3.1:70b",
        max_tokens: 8192,
        temperature: 0.1,
        cache_enabled: true,
        theme: "default",
        reasoning_depth: "deep",
        configured: false,
      },
    });
  }

  static getInstance(): ConfigManager {
    if (!ConfigManager.instance) {
      ConfigManager.instance = new ConfigManager();
    }
    return ConfigManager.instance;
  }

  get psDir(): string {
    return PS_DIR;
  }

  isConfigured(): boolean {
    return this.store.get("configured") === true && this.getApiKey() !== "";
  }

  setApiKey(key: string): void {
    this.store.set("ollama_api_key", encrypt(key));
  }

  getApiKey(): string {
    const raw = this.store.get("ollama_api_key");
    if (!raw) return "";
    try {
      return decrypt(raw);
    } catch {
      return "";
    }
  }

  get<K extends keyof ConfigSchema>(key: K): ConfigSchema[K] {
    return this.store.get(key);
  }

  set<K extends keyof ConfigSchema>(key: K, value: ConfigSchema[K]): void {
    this.store.set(key, value);
  }

  getAll(): Omit<ConfigSchema, "ollama_api_key"> & { ollama_api_key: string } {
    return {
      ollama_api_key: this.getApiKey() ? "••••••••" + this.getApiKey().slice(-4) : "(not set)",
      ollama_base_url: this.store.get("ollama_base_url"),
      model: this.store.get("model"),
      max_tokens: this.store.get("max_tokens"),
      temperature: this.store.get("temperature"),
      cache_enabled: this.store.get("cache_enabled"),
      theme: this.store.get("theme"),
      reasoning_depth: this.store.get("reasoning_depth"),
      configured: this.store.get("configured"),
    };
  }

  markConfigured(): void {
    this.store.set("configured", true);
  }

  reset(): void {
    this.store.clear();
  }
}
