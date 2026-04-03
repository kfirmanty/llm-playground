import { NextRequest, NextResponse } from "next/server";
import { generate } from "@/lib/llm";
import { GenerateRequest, GenerateResponse } from "@/lib/types";

export async function POST(request: NextRequest) {
  try {
    const body: GenerateRequest = await request.json();

    if (!body.messages || body.messages.length === 0) {
      return NextResponse.json(
        { error: "messages array is required" },
        { status: 400 }
      );
    }

    const raw = await generate(body.systemPrompt, body.messages, body.model);
    const trimmed = raw.trim();

    let result: GenerateResponse;
    if (trimmed.startsWith("QUESTION:")) {
      result = {
        type: "question",
        question: trimmed.slice("QUESTION:".length).trim(),
      };
    } else {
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
