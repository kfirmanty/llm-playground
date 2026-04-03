import { NextRequest, NextResponse } from "next/server";
import { ingest } from "@/lib/rag";

export async function POST(request: NextRequest) {
  try {
    const { tool, name, text } = await request.json() as {
      tool: string;
      name: string;
      text: string;
    };

    if (!tool || !text) {
      return NextResponse.json({ error: "tool and text are required" }, { status: 400 });
    }

    const collectionId = await ingest(tool, name || "untitled", text);
    return NextResponse.json({ collectionId });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("RAG ingest error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
