import { NextRequest, NextResponse } from "next/server";
import { generate } from "@/lib/llm";
import { TurnRequest, TurnResponse, ActionResult, Character } from "@/app/dungeon-master/types";
import { parseActions, executeAction, formatResultForLlm } from "@/app/dungeon-master/actions";
import { enrichWithRag, autoIngest } from "@/lib/rag/middleware";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as TurnRequest & {
      characters?: Record<string, Character>;
      ragEnabled?: boolean;
    };

    if (!body.messages?.length) {
      return NextResponse.json({ error: "messages required" }, { status: 400 });
    }

    const { enrichedMessages, debug } = await enrichWithRag(
      body.systemPrompt,
      body.messages,
      body.ragEnabled ?? false,
      "dungeon-master"
    );

    // Phase 1: Generate narrative with [ROLL:...] tags
    const phase1Raw = await generate(body.systemPrompt, enrichedMessages, body.model);
    let phase1Text = phase1Raw.trim();
    if (phase1Text.startsWith("```")) {
      phase1Text = phase1Text.replace(/^```\w*\n?/, "").replace(/\n?```$/, "");
    }

    const { narrative, actions } = parseActions(phase1Text);

    // Auto-ingest the narrative for future RAG retrieval
    if (narrative) {
      autoIngest("dungeon-master", "turn-narrative", narrative);
    }

    if (actions.length === 0) {
      return NextResponse.json({ phase1Narrative: narrative, diceResults: [], phase2Narrative: "", debug });
    }

    const characters = body.characters ?? {};
    const results: ActionResult[] = actions.map((action) =>
      executeAction(action, characters)
    );

    const rollSummary = results
      .map((r, i) => `Roll ${i + 1}: ${formatResultForLlm(r)}`)
      .join("\n");

    const phase2Messages = [
      ...enrichedMessages,
      { role: "assistant" as const, content: narrative },
      {
        role: "user" as const,
        content: `The following rolls were resolved:\n${rollSummary}\n\nContinue the narrative based on these results. Describe what happens — do NOT request any more rolls in this response.`,
      },
    ];

    const phase2Raw = await generate(body.systemPrompt, phase2Messages, body.model);
    let phase2Text = phase2Raw.trim();
    if (phase2Text.startsWith("```")) {
      phase2Text = phase2Text.replace(/^```\w*\n?/, "").replace(/\n?```$/, "");
    }
    phase2Text = phase2Text.replace(/\[ROLL[^\]]*\]/gi, "").trim();

    if (phase2Text) {
      autoIngest("dungeon-master", "turn-outcome", phase2Text);
    }

    const result: TurnResponse & { debug: typeof debug } = {
      phase1Narrative: narrative,
      diceResults: results,
      phase2Narrative: phase2Text,
      debug,
    };
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("DM turn error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
