import { NextRequest, NextResponse } from "next/server";
import { generate } from "@/lib/llm";

const SUMMARIZE_PROMPT = `You are a concise narrator summarizing what has happened so far in a tabletop RPG session.

RULES:
- Write a brief summary in 3-5 sentences, past tense, third person.
- Include: key events, important NPCs met, items found, combat outcomes, and current situation.
- Do NOT include game mechanics (dice rolls, DCs, etc.) — only narrative facts.
- Keep it under 150 words.`;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as {
      entries: { actor: string; content: string }[];
      model?: string;
    };

    if (!body.entries?.length) {
      return NextResponse.json({ summary: "" });
    }

    // Format entries as a conversation transcript for the summarizer
    const transcript = body.entries
      .map((e) => {
        const label = e.actor === "player" ? "Player" : "DM";
        // Truncate long entries to save tokens
        const content = e.content.length > 300
          ? e.content.slice(0, 300) + "..."
          : e.content;
        return `${label}: ${content}`;
      })
      .join("\n\n");

    const messages = [
      {
        role: "user" as const,
        content: `Summarize this RPG session so far:\n\n${transcript}`,
      },
    ];

    const raw = await generate(SUMMARIZE_PROMPT, messages, body.model);
    return NextResponse.json({ summary: raw.trim() });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("Summarize error:", message);
    return NextResponse.json({ summary: "" });
  }
}
