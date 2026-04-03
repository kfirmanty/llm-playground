"use client";

import { GROQ_MODELS } from "@/lib/llm/groq";

export function ModelSelector({
  active,
  onSelect,
}: {
  active: string;
  onSelect: (model: string) => void;
}) {
  return (
    <div className="px-4 py-2 border-b border-zinc-800">
      <label className="text-[10px] uppercase tracking-wider text-zinc-500 mb-1 block">
        Model
      </label>
      <select
        value={active}
        onChange={(e) => onSelect(e.target.value)}
        className="w-full bg-zinc-800 text-zinc-200 text-xs rounded-lg px-2.5 py-1.5 border border-zinc-700 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
      >
        {GROQ_MODELS.map((m) => (
          <option key={m.id} value={m.id}>
            {m.label} — {m.description}
          </option>
        ))}
      </select>
    </div>
  );
}
