"use client";

import { useState } from "react";
import { useGame } from "./use-game";
import { NarrativePanel } from "./narrative-panel";
import { CharacterPanel } from "./character-panel";
import { RACES, CLASSES } from "./presets";
import { GROQ_MODELS } from "@/lib/llm/groq";
import { DebugPanel } from "@/app/components/debug-panel";

export default function DungeonMasterPage() {
  const game = useGame();

  if (!game.started) {
    return <CharacterCreation onStart={game.startGame} model={game.model} onModelChange={game.setModel} />;
  }

  return (
    <div className="h-full grid grid-cols-[1fr_320px] overflow-hidden">
      <NarrativePanel
        narrative={game.narrative}
        isProcessing={game.isProcessing}
        error={game.error}
        onSend={game.sendAction}
      />
      <div className="flex flex-col h-full overflow-hidden">
        <div className="flex-1 overflow-hidden">
          <CharacterPanel
            player={game.player}
            companions={game.companions}
          />
        </div>
        <DebugPanel debug={game.lastDebug} ragEnabled={game.ragEnabled} onToggleRag={game.setRagEnabled} />
      </div>
    </div>
  );
}

function CharacterCreation({
  onStart,
  model,
  onModelChange,
}: {
  onStart: (name: string, race: string, characterClass: string) => void;
  model: string;
  onModelChange: (model: string) => void;
}) {
  const [name, setName] = useState("");
  const [race, setRace] = useState("human");
  const [charClass, setCharClass] = useState("fighter");

  const handleStart = () => {
    const finalName = name.trim() || "Adventurer";
    onStart(finalName, race, charClass);
  };

  return (
    <div className="h-full flex items-center justify-center p-8">
      <div className="max-w-md w-full space-y-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-amber-500">Dungeon Master</h1>
          <p className="text-sm text-zinc-500 mt-1">Create your character to begin the adventure</p>
        </div>

        <div className="space-y-4 bg-zinc-900 rounded-xl border border-zinc-800 p-6">
          <div>
            <label className="text-xs text-zinc-400 uppercase tracking-wider block mb-1">Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter character name"
              className="w-full bg-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-amber-600"
            />
          </div>

          <div>
            <label className="text-xs text-zinc-400 uppercase tracking-wider block mb-1">Race</label>
            <select
              value={race}
              onChange={(e) => setRace(e.target.value)}
              className="w-full bg-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-200 border border-zinc-700 focus:outline-none focus:ring-1 focus:ring-amber-600 cursor-pointer"
            >
              {RACES.map((r) => (
                <option key={r} value={r}>
                  {r.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs text-zinc-400 uppercase tracking-wider block mb-1">Class</label>
            <select
              value={charClass}
              onChange={(e) => setCharClass(e.target.value)}
              className="w-full bg-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-200 border border-zinc-700 focus:outline-none focus:ring-1 focus:ring-amber-600 cursor-pointer"
            >
              {CLASSES.map((c) => (
                <option key={c} value={c}>
                  {c.replace(/\b\w/g, (ch) => ch.toUpperCase())}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs text-zinc-400 uppercase tracking-wider block mb-1">AI Model</label>
            <select
              value={model}
              onChange={(e) => onModelChange(e.target.value)}
              className="w-full bg-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-200 border border-zinc-700 focus:outline-none focus:ring-1 focus:ring-amber-600 cursor-pointer"
            >
              {GROQ_MODELS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label} — {m.description}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={handleStart}
            className="w-full rounded-lg bg-amber-700 py-2.5 text-sm font-semibold text-white hover:bg-amber-600 transition-colors"
          >
            Begin Adventure
          </button>
        </div>
      </div>
    </div>
  );
}
