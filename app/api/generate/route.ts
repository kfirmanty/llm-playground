import { NextRequest, NextResponse } from "next/server";
import { generate } from "@/lib/llm";
import { GenerateRequest, GenerateResponse } from "@/lib/types";
import { summarizeHtml } from "@/lib/html-summary";

export async function POST(request: NextRequest) {
  try {
    const body: GenerateRequest = await request.json();

    if (!body.messages || body.messages.length === 0) {
      return NextResponse.json(
        { error: "messages array is required" },
        { status: 400 }
      );
    }

    // If there's an existing design, inject a compressed summary as context
    // so the LLM can iterate without the full HTML blowing the token budget
    let messages = body.messages;
    if (body.currentHtml) {
      const summary = summarizeHtml(body.currentHtml);
      messages = [
        {
          role: "user" as const,
          content: "Here is my initial design request:",
        },
        // Find the first user message (original prompt) and keep it
        ...messages.slice(0, 1),
        {
          role: "assistant" as const,
          content: `I generated a design with this structure:\n${summary}`,
        },
        // Include only the latest user message (the modification request)
        ...messages.slice(-1),
      ];
    }

    const raw = await generate(messages, body.mode || "creative", body.model);
    const trimmed = raw.trim();

    let result: GenerateResponse;
    if (trimmed.startsWith("QUESTION:")) {
      result = { type: "question", question: trimmed.slice("QUESTION:".length).trim() };
    } else {
      // Strip markdown fences if the LLM wrapped the HTML despite instructions
      let html = trimmed;
      if (html.startsWith("```")) {
        html = html.replace(/^```(?:html)?\n?/, "").replace(/\n?```$/, "");
      }
      result = { type: "html", html };
    }

    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("Generate error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
