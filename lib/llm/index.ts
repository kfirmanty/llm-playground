import { generateWithClaude } from "./claude";
import { generateWithOllama } from "./ollama";
import { generateWithGroq } from "./groq";

type Messages = { role: "user" | "assistant"; content: string }[];

export async function generate(
  systemPrompt: string,
  messages: Messages,
  model?: string
): Promise<string> {
  const provider = process.env.LLM_PROVIDER || "claude";

  switch (provider) {
    case "claude":
      return generateWithClaude(systemPrompt, messages);
    case "ollama":
      return generateWithOllama(systemPrompt, messages);
    case "groq":
      return generateWithGroq(systemPrompt, messages, model);
    default:
      throw new Error(
        `Unknown LLM_PROVIDER: ${provider}. Use "claude", "ollama", or "groq".`
      );
  }
}
