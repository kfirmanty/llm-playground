"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { NarrativeEntry } from "./types";

export function NarrativePanel({
  narrative,
  isProcessing,
  error,
  onSend,
}: {
  narrative: NarrativeEntry[];
  isProcessing: boolean;
  error: string | null;
  onSend: (text: string) => void;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [text, setText] = useState("");

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [narrative, isProcessing]);

  const handleSubmit = useCallback(() => {
    const trimmed = text.trim();
    if (!trimmed || isProcessing) return;
    onSend(trimmed);
    setText("");
  }, [text, isProcessing, onSend]);

  return (
    <div className="flex flex-col h-full min-h-0 bg-zinc-900">
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-4">
        {narrative.map((entry) => (
          <NarrativeEntryView key={entry.id} entry={entry} />
        ))}
        {isProcessing && (
          <div className="text-amber-400/70 text-sm italic animate-pulse">
            The Dungeon Master is thinking...
          </div>
        )}
        {error && (
          <div className="bg-red-950/50 border border-red-800 rounded-lg px-4 py-2.5 text-sm text-red-400">
            {error}
          </div>
        )}
      </div>

      <div className="flex gap-2 p-4 border-t border-zinc-800">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleSubmit();
            }
          }}
          placeholder="What do you do?"
          disabled={isProcessing}
          className="flex-1 rounded-lg bg-zinc-800 px-4 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-amber-600 disabled:opacity-50"
        />
        <button
          onClick={handleSubmit}
          disabled={isProcessing || !text.trim()}
          className="rounded-lg bg-amber-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-amber-600 disabled:opacity-40 transition-colors"
        >
          Act
        </button>
      </div>
    </div>
  );
}

function NarrativeEntryView({ entry }: { entry: NarrativeEntry }) {
  if (entry.actionType === "player_action") {
    return (
      <div className="flex justify-end">
        <div className="max-w-[80%] bg-indigo-900/50 border border-indigo-800/50 rounded-2xl rounded-br-md px-4 py-2.5 text-sm text-indigo-200">
          {entry.content}
        </div>
      </div>
    );
  }

  if (entry.actionType === "dice_roll") {
    const isSuccess = entry.checkResults[0]?.success;
    const dice = entry.diceResults[0];
    return (
      <div className="flex justify-center">
        <div
          className={`inline-flex items-center gap-3 rounded-lg px-4 py-2 text-sm font-mono border ${
            isSuccess === undefined
              ? "bg-zinc-800 border-zinc-700 text-zinc-300"
              : isSuccess
                ? "bg-emerald-950/50 border-emerald-800/50 text-emerald-300"
                : "bg-red-950/50 border-red-800/50 text-red-300"
          }`}
        >
          <span className="text-lg">
            {dice?.naturalMax ? "🎯" : dice?.naturalMin ? "💀" : "🎲"}
          </span>
          <span>{entry.content}</span>
        </div>
      </div>
    );
  }

  // DM narration
  return (
    <div className="max-w-[95%]">
      <div className="text-[13px] text-amber-600/60 mb-1 font-medium uppercase tracking-wider">
        Dungeon Master
      </div>
      <div className="text-[15px] leading-relaxed text-zinc-200 whitespace-pre-wrap font-serif">
        {entry.content}
      </div>
    </div>
  );
}
