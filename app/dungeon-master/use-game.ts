"use client";

import { useState, useCallback, useRef } from "react";
import { DebugInfo } from "@/lib/types";
import { Character, Scene, NarrativeEntry, TurnResponse } from "./types";
import { createCharacter } from "./rules/engine";
import { createCompanions, STARTING_SCENE } from "./presets";
import { buildDmSystemPrompt } from "./prompts";

const RECENT_WINDOW = 8;

type GameState = {
  started: boolean;
  player: Character | null;
  companions: Character[];
  scene: Scene;
  narrative: NarrativeEntry[];
  isProcessing: boolean;
  error: string | null;
  model: string;
  ragEnabled: boolean;
  lastDebug: DebugInfo | null;
};

function turnEntriesToResponse(turn: TurnResponse): NarrativeEntry[] {
  const entries: NarrativeEntry[] = [];

  if (turn.phase1Narrative) {
    entries.push({
      id: crypto.randomUUID(),
      actor: "dm",
      content: turn.phase1Narrative,
      actionType: "narration",
      diceResults: [],
      checkResults: [],
    });
  }

  for (const result of turn.diceResults) {
    entries.push({
      id: crypto.randomUUID(),
      actor: "system",
      content: result.description,
      actionType: "dice_roll",
      diceResults: result.checkResult
        ? [result.checkResult.diceResult]
        : result.attackResult
          ? [result.attackResult.attackRoll]
          : [],
      checkResults: result.checkResult ? [result.checkResult] : [],
    });
  }

  if (turn.phase2Narrative) {
    entries.push({
      id: crypto.randomUUID(),
      actor: "dm",
      content: turn.phase2Narrative,
      actionType: "narration",
      diceResults: [],
      checkResults: [],
    });
  }

  return entries;
}

export function useGame() {
  const [state, setState] = useState<GameState>({
    started: false,
    player: null,
    companions: [],
    scene: STARTING_SCENE,
    narrative: [],
    isProcessing: false,
    error: null,
    model: "moonshotai/kimi-k2-instruct",
    ragEnabled: false,
    lastDebug: null,
  });

  // Cache: summary of entries older than the recent window
  // summarizedUpTo tracks how many entries have been summarized
  const summaryCache = useRef<{ text: string; summarizedUpTo: number }>({
    text: "",
    summarizedUpTo: 0,
  });

  const setModel = useCallback((model: string) => {
    setState((s) => ({ ...s, model }));
  }, []);

  const setRagEnabled = useCallback((ragEnabled: boolean) => {
    setState((s) => ({ ...s, ragEnabled }));
  }, []);

  /**
   * Fetch a summary of older narrative entries from the LLM.
   * Only re-summarizes when new entries have fallen outside the recent window.
   */
  async function getHistorySummary(
    narrative: NarrativeEntry[],
    model: string
  ): Promise<string> {
    const olderEntries = narrative.slice(0, -RECENT_WINDOW);
    if (olderEntries.length === 0) return "";

    // Check if we already summarized up to this point
    if (summaryCache.current.summarizedUpTo === olderEntries.length) {
      return summaryCache.current.text;
    }

    // Need to (re-)summarize
    const entriesToSummarize = olderEntries
      .filter((e) => e.actionType !== "dice_roll")
      .map((e) => ({ actor: e.actor, content: e.content }));

    if (entriesToSummarize.length === 0) return summaryCache.current.text;

    try {
      const response = await fetch("/api/dungeon-master/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entries: entriesToSummarize, model }),
      });

      if (response.ok) {
        const data = await response.json();
        summaryCache.current = {
          text: data.summary || "",
          summarizedUpTo: olderEntries.length,
        };
        return summaryCache.current.text;
      }
    } catch {
      // Summarization is best-effort — don't block the game
    }

    return summaryCache.current.text;
  }

  const startGame = useCallback(
    async (name: string, race: string, characterClass: string) => {
      const player = createCharacter(race, characterClass, name);
      const companions = createCompanions(characterClass);
      const scene = STARTING_SCENE;
      const party = [player, ...companions];

      // Reset summary cache for new game
      summaryCache.current = { text: "", summarizedUpTo: 0 };

      setState((s) => ({
        ...s,
        started: true,
        player,
        companions,
        scene,
        narrative: [],
        isProcessing: true,
        error: null,
      }));

      try {
        const systemPrompt = buildDmSystemPrompt(party, scene);
        const response = await fetch("/api/dungeon-master/turn", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemPrompt,
            messages: [
              { role: "user", content: "Begin the adventure. Set the scene and introduce the party to this location. Have each companion say something in character." },
            ],
            model: state.model,
            characters: Object.fromEntries(party.map((c) => [c.name, c])),
            ragEnabled: state.ragEnabled,
          }),
        });

        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.error || `HTTP ${response.status}`);
        }

        const turnData = await response.json();
        const turn: TurnResponse = turnData;
        const entries = turnEntriesToResponse(turn);

        if (turnData.debug) console.log("[DM] Debug:", turnData.debug);

        setState((s) => ({
          ...s,
          narrative: entries,
          isProcessing: false,
          lastDebug: turnData.debug ?? null,
        }));
      } catch (err) {
        setState((s) => ({
          ...s,
          isProcessing: false,
          error: err instanceof Error ? err.message : "Something went wrong",
        }));
      }
    },
    [state.model]
  );

  const sendAction = useCallback(
    async (text: string) => {
      if (!state.player) return;

      const playerEntry: NarrativeEntry = {
        id: crypto.randomUUID(),
        actor: "player",
        content: text,
        actionType: "player_action",
        diceResults: [],
        checkResults: [],
      };

      setState((s) => ({
        ...s,
        narrative: [...s.narrative, playerEntry],
        isProcessing: true,
        error: null,
      }));

      try {
        const party = [state.player, ...state.companions];
        const systemPrompt = buildDmSystemPrompt(party, state.scene);
        const allNarrative = [...state.narrative, playerEntry];

        // Summarize older history if needed (extra LLM call, cached)
        const summary = await getHistorySummary(allNarrative, state.model);

        // Build recent conversation window
        const recentEntries = allNarrative.slice(-RECENT_WINDOW);
        const historyMessages = recentEntries
          .filter((e) => e.actionType !== "dice_roll")
          .map((e) => ({
            role: (e.actor === "player" ? "user" : "assistant") as "user" | "assistant",
            content: e.content,
          }));

        // Prepend summary of older history if available
        const messages: { role: "user" | "assistant"; content: string }[] = [];
        if (summary) {
          messages.push({
            role: "assistant",
            content: `[Story so far: ${summary}]`,
          });
        }
        messages.push(...historyMessages);
        // Ensure the last message is the player's action
        if (messages[messages.length - 1]?.content !== text) {
          messages.push({ role: "user", content: text });
        }

        const characters = Object.fromEntries(party.map((c) => [c.name, c]));

        const response = await fetch("/api/dungeon-master/turn", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemPrompt,
            messages,
            model: state.model,
            characters,
            ragEnabled: state.ragEnabled,
          }),
        });

        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.error || `HTTP ${response.status}`);
        }

        const turnData = await response.json();
        const turn: TurnResponse = turnData;
        const entries = turnEntriesToResponse(turn);

        if (turnData.debug) console.log("[DM] Debug:", turnData.debug);

        setState((s) => ({
          ...s,
          narrative: [...s.narrative, ...entries],
          isProcessing: false,
          lastDebug: turnData.debug ?? null,
        }));
      } catch (err) {
        setState((s) => ({
          ...s,
          isProcessing: false,
          error: err instanceof Error ? err.message : "Something went wrong",
        }));
      }
    },
    [state.player, state.companions, state.scene, state.narrative, state.model]
  );

  return { ...state, setModel, setRagEnabled, startGame, sendAction };
}
