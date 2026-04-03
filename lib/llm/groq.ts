const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
const HF_URL = "https://router.huggingface.co/v1/chat/completions";
const GROQ_DEFAULT_MODEL = process.env.GROQ_MODEL || "llama-3.3-70b-versatile";

export const GROQ_MODELS = [
  { id: "moonshotai/kimi-k2-instruct", label: "Kimi K2", description: "Best for creative & code" },
  { id: "llama-3.3-70b-versatile", label: "Llama 3.3 70B", description: "Versatile general purpose" },
  { id: "meta-llama/llama-4-scout-17b-16e-instruct", label: "Llama 4 Scout", description: "High token limit" },
  { id: "qwen/qwen3-32b", label: "Qwen3 32B", description: "Good at code" },
  { id: "llama-3.1-8b-instant", label: "Llama 3.1 8B", description: "Fast, lower quality" },
] as const;

// Rate limit status codes that trigger HF fallback
const RATE_LIMIT_CODES = new Set([429, 413]);

async function callOpenAiCompatible(
  url: string,
  apiKey: string,
  model: string,
  systemPrompt: string,
  messages: { role: "user" | "assistant"; content: string }[]
): Promise<Response> {
  return fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: systemPrompt },
        ...messages,
      ],
      max_tokens: 8192,
      temperature: 0.7,
    }),
  });
}

export async function generateWithGroq(
  systemPrompt: string,
  messages: { role: "user" | "assistant"; content: string }[],
  model?: string
): Promise<string> {
  const groqKey = process.env.GROQ_API_KEY;
  if (!groqKey) {
    throw new Error("GROQ_API_KEY is not set");
  }

  const selectedModel = model || GROQ_DEFAULT_MODEL;

  // Try Groq first
  const groqResponse = await callOpenAiCompatible(
    GROQ_URL, groqKey, selectedModel, systemPrompt, messages
  );

  if (groqResponse.ok) {
    const data = await groqResponse.json();
    return data.choices[0].message.content;
  }

  // If rate limited and HF token is available, fall back to HF
  const hfKey = process.env.HF_TOKEN;
  if (RATE_LIMIT_CODES.has(groqResponse.status) && hfKey) {
    console.warn(
      `Groq rate limited (${groqResponse.status}), falling back to Hugging Face`
    );

    // Map Groq model IDs to HF-compatible IDs (most work as-is since HF
    // routes to the same providers, but some need the full HF model path)
    const hfResponse = await callOpenAiCompatible(
      HF_URL, hfKey, selectedModel, systemPrompt, messages
    );

    if (hfResponse.ok) {
      const data = await hfResponse.json();
      return data.choices[0].message.content;
    }

    const hfError = await hfResponse.text();
    throw new Error(
      `Groq rate limited, HF fallback also failed (${hfResponse.status}): ${hfError}`
    );
  }

  // Not a rate limit error, or no HF token — throw the Groq error
  const errorText = await groqResponse.text();
  throw new Error(`Groq error (${groqResponse.status}): ${errorText}`);
}
