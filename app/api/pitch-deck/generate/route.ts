import { NextRequest, NextResponse } from "next/server";
import { generate } from "@/lib/llm";
import { SlideGenerateRequest, SlideGenerateResponse } from "@/app/pitch-deck/types";
import { enrichWithRag, autoIngest } from "@/lib/rag/middleware";

const IMG_RE = /<<IMG:(.*?)>>/g;

function extractImagePlaceholders(html: string): { id: string; prompt: string; maxWidth: string; maxHeight: string }[] {
  const placeholders: { id: string; prompt: string; maxWidth: string; maxHeight: string }[] = [];
  let match;
  const re = new RegExp(IMG_RE.source, IMG_RE.flags);
  while ((match = re.exec(html)) !== null) {
    const inner = match[1].trim();
    // Parse format: max-width|max-height|description  OR  just description
    const parts = inner.split("|");
    if (parts.length >= 3) {
      placeholders.push({
        id: crypto.randomUUID(),
        maxWidth: parts[0].trim(),
        maxHeight: parts[1].trim(),
        prompt: parts.slice(2).join("|").trim(),
      });
    } else {
      placeholders.push({
        id: crypto.randomUUID(),
        maxWidth: "100%",
        maxHeight: "50vh",
        prompt: inner,
      });
    }
  }
  return placeholders;
}

function validateSlides(arr: unknown[]): { title: string; html: string; images: { id: string; prompt: string; maxWidth: string; maxHeight: string }[] }[] {
  if (!Array.isArray(arr) || arr.length === 0) {
    throw new Error("Expected non-empty array of slides");
  }
  return arr.map((item: unknown, i: number) => {
    const obj = item as Record<string, unknown>;
    const html = typeof obj.html === "string" ? obj.html : "";
    return {
      title: typeof obj.title === "string" ? obj.title : `Slide ${i + 1}`,
      html,
      images: extractImagePlaceholders(html),
    };
  });
}

function tryParse(text: string) {
  // Try as-is first
  try {
    const parsed = JSON.parse(text);
    if (Array.isArray(parsed)) return validateSlides(parsed);
    if (parsed?.slides) return validateSlides(parsed.slides);
  } catch { /* continue */ }

  // Try with repair (trailing commas, etc.)
  try {
    const repaired = repairJson(text);
    const parsed = JSON.parse(repaired);
    if (Array.isArray(parsed)) return validateSlides(parsed);
    if (parsed?.slides) return validateSlides(parsed.slides);
  } catch { /* continue */ }

  return null;
}

function extractSlidesJson(raw: string) {
  let text = raw.trim();

  // Strip markdown fences
  if (text.startsWith("```")) {
    text = text.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "");
  }

  // Try full text
  const fullResult = tryParse(text);
  if (fullResult) return fullResult;

  // Try extracting [...] array
  const arrStart = text.indexOf("[");
  const arrEnd = text.lastIndexOf("]");
  if (arrStart !== -1 && arrEnd > arrStart) {
    const arrResult = tryParse(text.slice(arrStart, arrEnd + 1));
    if (arrResult) return arrResult;
  }

  // Try extracting {...} object with .slides
  const objStart = text.indexOf("{");
  const objEnd = text.lastIndexOf("}");
  if (objStart !== -1 && objEnd > objStart) {
    const objResult = tryParse(text.slice(objStart, objEnd + 1));
    if (objResult) return objResult;
  }

  // Last resort: the LLM may have output truncated JSON (hit token limit).
  // Try to salvage whatever complete slides we can find.
  const salvaged = salvagePartialJson(text);
  if (salvaged && salvaged.length > 0) {
    console.warn(`Salvaged ${salvaged.length} slides from truncated JSON`);
    return salvaged;
  }

  console.error("Failed to parse LLM response. First 1000 chars:", text.slice(0, 1000));
  throw new Error("Could not parse slide data from LLM response");
}

// When the LLM hits the token limit mid-JSON, we can often recover
// the complete slide objects that were written before truncation.
function salvagePartialJson(text: string) {
  const slidePattern = /\{\s*"title"\s*:\s*"([^"]*?)"\s*,\s*"html"\s*:\s*"((?:[^"\\]|\\.)*)"\s*\}/g;
  const slides: { title: string; html: string; images: { id: string; prompt: string; maxWidth: string; maxHeight: string }[] }[] = [];
  let match;
  while ((match = slidePattern.exec(text)) !== null) {
    const html = match[2].replace(/\\"/g, '"').replace(/\\\\/g, "\\");
    slides.push({
      title: match[1],
      html,
      images: extractImagePlaceholders(html),
    });
  }
  return slides.length > 0 ? slides : null;
}

// Attempt to fix common JSON issues from LLMs: unescaped quotes inside strings,
// trailing commas, etc.
function repairJson(text: string): string {
  // Remove trailing commas before ] or }
  let fixed = text.replace(/,\s*([}\]])/g, "$1");
  return fixed;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as SlideGenerateRequest & { ragEnabled?: boolean };

    if (!body.messages?.length) {
      return NextResponse.json({ error: "messages required" }, { status: 400 });
    }

    const { enrichedMessages, debug } = await enrichWithRag(
      body.systemPrompt,
      body.messages,
      body.ragEnabled ?? false,
      "pitch-deck"
    );

    const raw = await generate(body.systemPrompt, enrichedMessages, body.model);
    const trimmed = raw.trim();

    if (trimmed.startsWith("QUESTION:")) {
      return NextResponse.json({ type: "question", question: trimmed.slice("QUESTION:".length).trim(), debug });
    }

    const slides = extractSlidesJson(trimmed);

    // Auto-ingest slide summaries for future RAG
    const summary = slides.map((s, i) => `Slide ${i + 1}: ${s.title}`).join("\n");
    autoIngest("pitch-deck", "deck-generation", summary);

    return NextResponse.json({ type: "slides", slides, debug });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("Pitch deck generate error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
