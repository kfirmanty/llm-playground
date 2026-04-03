import Anthropic from "@anthropic-ai/sdk";
import { getSystemPrompt, type DesignMode } from "./system-prompt";

const client = new Anthropic();

export async function generateWithClaude(
  messages: { role: "user" | "assistant"; content: string }[],
  mode: DesignMode
): Promise<string> {
  const response = await client.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 8192,
    system: getSystemPrompt(mode),
    messages,
  });

  const block = response.content[0];
  if (block.type === "text") {
    return block.text;
  }
  throw new Error("Unexpected response type from Claude");
}
