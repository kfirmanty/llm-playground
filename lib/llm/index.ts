import { generateWithClaude } from "./claude";
import { generateWithOllama } from "./ollama";
import { generateWithGroq } from "./groq";
import type { DesignMode } from "./system-prompt";

type Messages = { role: "user" | "assistant"; content: string }[];

export async function generate(messages: Messages, mode: DesignMode, model?: string): Promise<string> {
  const provider = process.env.LLM_PROVIDER || "claude";

  switch (provider) {
    case "claude":
      return generateWithClaude(messages, mode);
    case "ollama":
      return generateWithOllama(messages, mode);
    case "groq":
      return generateWithGroq(messages, mode, model);
    default:
      throw new Error(`Unknown LLM_PROVIDER: ${provider}. Use "claude", "ollama", or "groq".`);
  }
}
