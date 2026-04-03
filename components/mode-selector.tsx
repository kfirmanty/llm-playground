"use client";

import { DesignMode } from "@/lib/types";
import { DESIGN_MODES } from "@/lib/llm/system-prompt";

export function ModeSelector({
  active,
  onSelect,
}: {
  active: DesignMode;
  onSelect: (mode: DesignMode) => void;
}) {
  return (
    <div className="flex gap-1.5 px-4 py-2 border-b border-zinc-800 overflow-x-auto">
      {DESIGN_MODES.map((m) => (
        <button
          key={m.id}
          onClick={() => onSelect(m.id)}
          className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
            active === m.id
              ? "bg-indigo-600 text-white"
              : "bg-zinc-800 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-700"
          }`}
          title={m.description}
        >
          {m.label}
        </button>
      ))}
    </div>
  );
}
