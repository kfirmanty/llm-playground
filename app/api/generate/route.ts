import { NextRequest, NextResponse } from "next/server";
import { generate } from "@/lib/llm";
import { GenerateRequest, GenerateResponse } from "@/lib/types";
import { enrichWithRag, autoIngest } from "@/lib/rag/middleware";

export async function POST(request: NextRequest) {
  try {
    const body: GenerateRequest = await request.json();

    if (!body.messages || body.messages.length === 0) {
      return NextResponse.json(
        { error: "messages array is required" },
        { status: 400 }
      );
    }

    const { enrichedMessages, debug } = await enrichWithRag(
      body.systemPrompt,
      body.messages,
      body.ragEnabled ?? false,
      body.ragTool
    );

    const raw = await generate(body.systemPrompt, enrichedMessages, body.model);
    const trimmed = raw.trim();

    let result: GenerateResponse & { debug: typeof debug };
    if (trimmed.startsWith("QUESTION:")) {
      result = {
        type: "question",
        question: trimmed.slice("QUESTION:".length).trim(),
        debug,
      };
    } else {
      let html = trimmed;
      if (html.startsWith("```")) {
        html = html.replace(/^```(?:html)?\n?/, "").replace(/\n?```$/, "");
      }
      result = { type: "html", html, debug };

      // Auto-ingest the generated design for future RAG retrieval
      if (body.ragTool) {
        const summary = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 1000);
        autoIngest(body.ragTool, "design-generation", summary);
      }
    }

    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("Generate error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
