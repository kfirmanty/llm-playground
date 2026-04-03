import { getSystemPrompt, type DesignMode } from "./system-prompt";

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_DEFAULT_MODEL = process.env.GROQ_MODEL || "llama-3.3-70b-versatile";

export const GROQ_MODELS = [
  { id: "moonshotai/kimi-k2-instruct", label: "Kimi K2", description: "Best for creative & code" },
  { id: "llama-3.3-70b-versatile", label: "Llama 3.3 70B", description: "Versatile general purpose" },
  { id: "meta-llama/llama-4-scout-17b-16e-instruct", label: "Llama 4 Scout", description: "High token limit" },
  { id: "qwen/qwen3-32b", label: "Qwen3 32B", description: "Good at code" },
  { id: "llama-3.1-8b-instant", label: "Llama 3.1 8B", description: "Fast, lower quality" },
] as const;

export async function generateWithGroq(
  messages: { role: "user" | "assistant"; content: string }[],
  mode: DesignMode,
  model?: string
): Promise<string> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new Error("GROQ_API_KEY is not set");
  }

  const response = await fetch(GROQ_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: model || GROQ_DEFAULT_MODEL,
      messages: [
        { role: "system", content: getSystemPrompt(mode) },
        ...messages,
      ],
      max_tokens: 8192,
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Groq error (${response.status}): ${text}`);
  }

  const data = await response.json();
  return data.choices[0].message.content;
}
