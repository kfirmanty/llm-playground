"use client";

import { ViewportSize } from "@/lib/types";

const ICONS: Record<ViewportSize, React.ReactNode> = {
  desktop: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="3" width="20" height="14" rx="2" />
      <line x1="8" y1="21" x2="16" y2="21" />
      <line x1="12" y1="17" x2="12" y2="21" />
    </svg>
  ),
  tablet: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="2" width="16" height="20" rx="2" />
      <line x1="12" y1="18" x2="12" y2="18" />
    </svg>
  ),
  mobile: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="5" y="2" width="14" height="20" rx="2" />
      <line x1="12" y1="18" x2="12" y2="18" />
    </svg>
  ),
};

export function ViewportControls({
  active,
  onSelect,
  scale,
  onReset,
}: {
  active: ViewportSize;
  onSelect: (size: ViewportSize) => void;
  scale: number;
  onReset: () => void;
}) {
  return (
    <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1 bg-zinc-800/90 backdrop-blur rounded-lg border border-zinc-700 px-2 py-1.5">
      {(Object.keys(ICONS) as ViewportSize[]).map((size) => (
        <button
          key={size}
          onClick={() => onSelect(size)}
          className={`p-1.5 rounded-md transition-colors ${
            active === size
              ? "bg-indigo-600 text-white"
              : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-700"
          }`}
          title={size}
        >
          {ICONS[size]}
        </button>
      ))}
      <div className="w-px h-5 bg-zinc-700 mx-1" />
      <button
        onClick={onReset}
        className="px-2 py-1 text-xs text-zinc-400 hover:text-zinc-200 rounded-md hover:bg-zinc-700 transition-colors"
      >
        {Math.round(scale * 100)}%
      </button>
    </div>
  );
}
