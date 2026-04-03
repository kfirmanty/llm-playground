import { DebugInfo } from "@/lib/types";
import { retrieve, RetrievedChunk, ingest } from "./index";

function estimateTokens(text: string): number {
  return Math.ceil(text.length / 4);
}

/**
 * Enrich messages with RAG context and build debug info.
 * Call this in API routes before the LLM call.
 */
export async function enrichWithRag(
  systemPrompt: string,
  messages: { role: "user" | "assistant"; content: string }[],
  ragEnabled: boolean,
  ragTool?: string
): Promise<{
  enrichedMessages: { role: "user" | "assistant"; content: string }[];
  debug: DebugInfo;
}> {
  let ragContext: RetrievedChunk[] = [];

  if (ragEnabled && ragTool) {
    try {
      const lastUserMsg = [...messages].reverse().find((m) => m.role === "user");
      if (lastUserMsg) {
        ragContext = await retrieve(lastUserMsg.content, ragTool);
      }
    } catch (err) {
      console.warn("RAG retrieval failed, continuing without:", err);
    }
  }

  // Inject RAG context as the first message if available
  let enrichedMessages = messages;
  if (ragContext.length > 0) {
    const contextStr = ragContext.map((c) => c.content).join("\n\n---\n\n");
    enrichedMessages = [
      {
        role: "assistant" as const,
        content: `Relevant context from previous interactions:\n${contextStr}`,
      },
      ...messages,
    ];
  }

  // Build full prompt preview for debug
  const allText = [
    `[SYSTEM] ${systemPrompt}`,
    ...enrichedMessages.map((m) => `[${m.role.toUpperCase()}] ${m.content}`),
  ].join("\n\n");

  const ragContextStr = ragContext.map((c) => c.content).join(" ");

  const debug: DebugInfo = {
    ragEnabled,
    ragContext,
    tokenEstimate: {
      systemPrompt: estimateTokens(systemPrompt),
      messages: estimateTokens(messages.map((m) => m.content).join(" ")),
      ragContext: estimateTokens(ragContextStr),
      total: estimateTokens(allText),
    },
    fullPromptPreview: allText.slice(0, 2000),
  };

  return { enrichedMessages, debug };
}

/**
 * Auto-ingest content after generation. Fire-and-forget.
 */
export function autoIngest(tool: string, name: string, text: string): void {
  ingest(tool, name, text).catch((err) => {
    console.warn("Auto-ingest failed:", err);
  });
}
