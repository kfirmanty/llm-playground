"use client";

import { Presentation } from "./types";

export function SlideThumbnails({
  presentation,
  currentIndex,
  onSelect,
}: {
  presentation: Presentation | null;
  currentIndex: number;
  onSelect: (index: number) => void;
}) {
  if (!presentation || presentation.slides.length === 0) return null;

  return (
    <div className="shrink-0 border-t border-zinc-800 bg-zinc-900 px-4 py-3">
      <div className="flex gap-2 overflow-x-auto pb-1">
        {presentation.slides.map((slide, i) => (
          <button
            key={slide.id}
            onClick={() => onSelect(i)}
            className={`shrink-0 w-[140px] rounded-lg border p-2 text-left transition-colors ${
              i === currentIndex
                ? "border-cyan-500 bg-cyan-950/30"
                : "border-zinc-700 bg-zinc-800 hover:border-zinc-600"
            }`}
          >
            <div
              className={`text-[10px] font-bold mb-0.5 ${
                i === currentIndex ? "text-cyan-400" : "text-zinc-500"
              }`}
            >
              {i + 1}
            </div>
            <div className="text-[11px] text-zinc-300 truncate">{slide.title}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
