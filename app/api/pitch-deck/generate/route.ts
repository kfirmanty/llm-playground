import { NextRequest, NextResponse } from "next/server";
import { generate } from "@/lib/llm";
import { SlideGenerateRequest, SlideGenerateResponse } from "@/app/pitch-deck/types";

function validateSlides(arr: unknown[]): { title: string; html: string }[] {
  if (!Array.isArray(arr) || arr.length === 0) {
    throw new Error("Expected non-empty array of slides");
  }
  return arr.map((item: unknown, i: number) => {
    const obj = item as Record<string, unknown>;
    return {
      title: typeof obj.title === "string" ? obj.title : `Slide ${i + 1}`,
      html: typeof obj.html === "string" ? obj.html : "",
    };
  });
}

function extractSlidesJson(raw: string): { title: string; html: string }[] {
  let text = raw.trim();

  // Strip markdown code fences
  if (text.startsWith("```")) {
    text = text.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "");
  }

  // Try direct parse
  try {
    const parsed = JSON.parse(text);
    if (Array.isArray(parsed)) return validateSlides(parsed);
    if (parsed?.slides) return validateSlides(parsed.slides);
  } catch { /* continue to fallbacks */ }

  // Fallback: extract [...] from text
  const arrStart = text.indexOf("[");
  const arrEnd = text.lastIndexOf("]");
  if (arrStart !== -1 && arrEnd > arrStart) {
    try {
      return validateSlides(JSON.parse(text.slice(arrStart, arrEnd + 1)));
    } catch { /* continue */ }
  }

  // Fallback: extract {...} with .slides property
  const objStart = text.indexOf("{");
  const objEnd = text.lastIndexOf("}");
  if (objStart !== -1 && objEnd > objStart) {
    try {
      const obj = JSON.parse(text.slice(objStart, objEnd + 1));
      if (obj?.slides) return validateSlides(obj.slides);
    } catch { /* continue */ }
  }

  throw new Error("Could not parse slide data from LLM response");
}

export async function POST(request: NextRequest) {
  try {
    const body: SlideGenerateRequest = await request.json();

    if (!body.messages?.length) {
      return NextResponse.json({ error: "messages required" }, { status: 400 });
    }

    const raw = await generate(body.systemPrompt, body.messages, body.model);
    const trimmed = raw.trim();

    // Check for clarifying question
    if (trimmed.startsWith("QUESTION:")) {
      const result: SlideGenerateResponse = {
        type: "question",
        question: trimmed.slice("QUESTION:".length).trim(),
      };
      return NextResponse.json(result);
    }

    const slides = extractSlidesJson(trimmed);
    const result: SlideGenerateResponse = { type: "slides", slides };
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("Pitch deck generate error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
