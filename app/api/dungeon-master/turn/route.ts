import { NextRequest, NextResponse } from "next/server";
import { generate } from "@/lib/llm";
import { TurnRequest, TurnResponse, ActionResult, Character } from "@/app/dungeon-master/types";
import { parseActions, executeAction, formatResultForLlm } from "@/app/dungeon-master/actions";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as TurnRequest & { characters?: Record<string, Character> };

    if (!body.messages?.length) {
      return NextResponse.json({ error: "messages required" }, { status: 400 });
    }

    // Phase 1: Generate narrative with [ROLL:...] tags
    const phase1Raw = await generate(body.systemPrompt, body.messages, body.model);
    const phase1Trimmed = phase1Raw.trim();

    // Strip markdown fences if present
    let phase1Text = phase1Trimmed;
    if (phase1Text.startsWith("```")) {
      phase1Text = phase1Text.replace(/^```\w*\n?/, "").replace(/\n?```$/, "");
    }

    // Parse actions from the narrative
    const { narrative, actions } = parseActions(phase1Text);

    // If no actions, return just the narrative
    if (actions.length === 0) {
      const result: TurnResponse = {
        phase1Narrative: narrative,
        diceResults: [],
        phase2Narrative: "",
      };
      return NextResponse.json(result);
    }

    // Execute each action through the rules engine
    const characters = body.characters ?? {};
    const results: ActionResult[] = actions.map((action) =>
      executeAction(action, characters)
    );

    // Format results for Phase 2 LLM context
    const rollSummary = results
      .map((r, i) => `Roll ${i + 1}: ${formatResultForLlm(r)}`)
      .join("\n");

    // Phase 2: Generate outcome narration based on roll results
    const phase2Messages = [
      ...body.messages,
      {
        role: "assistant" as const,
        content: narrative,
      },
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
    // Strip any accidental roll tags from phase 2
    phase2Text = phase2Text.replace(/\[ROLL[^\]]*\]/gi, "").trim();

    const result: TurnResponse = {
      phase1Narrative: narrative,
      diceResults: results,
      phase2Narrative: phase2Text,
    };
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("DM turn error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
