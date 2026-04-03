"use client";

import { useState, useCallback } from "react";
import { Character, Scene, NarrativeEntry, TurnResponse } from "./types";
import { createCharacter } from "./rules/engine";
import { createCompanions, STARTING_SCENE } from "./presets";
import { buildDmSystemPrompt } from "./prompts";

type GameState = {
  started: boolean;
  player: Character | null;
  companions: Character[];
  scene: Scene;
  narrative: NarrativeEntry[];
  isProcessing: boolean;
  error: string | null;
  model: string;
};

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
  });

  const setModel = useCallback((model: string) => {
    setState((s) => ({ ...s, model }));
  }, []);

  const startGame = useCallback(
    async (name: string, race: string, characterClass: string) => {
      const player = createCharacter(race, characterClass, name);
      const companions = createCompanions(characterClass);
      const scene = STARTING_SCENE;
      const party = [player, ...companions];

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
          }),
        });

        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.error || `HTTP ${response.status}`);
        }

        const turn: TurnResponse = await response.json();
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
            diceResults: result.checkResult ? [result.checkResult.diceResult] : result.attackResult ? [result.attackResult.attackRoll] : [],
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

        setState((s) => ({
          ...s,
          narrative: entries,
          isProcessing: false,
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

        // Build conversation history from recent narrative (last 8 entries)
        const recentEntries = state.narrative.slice(-8);
        const historyMessages = recentEntries
          .filter((e) => e.actionType !== "dice_roll")
          .map((e) => ({
            role: (e.actor === "player" ? "user" : "assistant") as "user" | "assistant",
            content: e.content,
          }));

        const messages = [
          ...historyMessages,
          { role: "user" as const, content: text },
        ];

        const characters = Object.fromEntries(party.map((c) => [c.name, c]));

        const response = await fetch("/api/dungeon-master/turn", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemPrompt,
            messages,
            model: state.model,
            characters,
          }),
        });

        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.error || `HTTP ${response.status}`);
        }

        const turn: TurnResponse = await response.json();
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
            diceResults: result.checkResult ? [result.checkResult.diceResult] : result.attackResult ? [result.attackResult.attackRoll] : [],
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

        setState((s) => ({
          ...s,
          narrative: [...s.narrative, ...entries],
          isProcessing: false,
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

  return { ...state, setModel, startGame, sendAction };
}
