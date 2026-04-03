"use client";

import { useState, useCallback } from "react";
import { ViewportSize, VIEWPORTS } from "./constants";
import { useCanvas } from "./use-canvas";

const VIEWPORT_ICONS: Record<ViewportSize, React.ReactNode> = {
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

export function DesignCanvas({ html }: { html: string | null }) {
  const [viewport, setViewport] = useState<ViewportSize>("desktop");
  const [copied, setCopied] = useState(false);
  const { scale, offset, resetView, handlers } = useCanvas();
  const { w, h } = VIEWPORTS[viewport];

  const handleExport = useCallback(() => {
    if (!html) return;
    navigator.clipboard.writeText(html).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }, [html]);

  return (
    <div className="relative w-full h-full bg-zinc-950">
      {/* Dot grid background */}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: "radial-gradient(circle, #525252 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />

      {/* Viewport controls */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1 bg-zinc-800/90 backdrop-blur rounded-lg border border-zinc-700 px-2 py-1.5">
        {(Object.keys(VIEWPORT_ICONS) as ViewportSize[]).map((size) => (
          <button
            key={size}
            onClick={() => setViewport(size)}
            className={`p-1.5 rounded-md transition-colors ${
              viewport === size
                ? "bg-indigo-600 text-white"
                : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-700"
            }`}
            title={size}
          >
            {VIEWPORT_ICONS[size]}
          </button>
        ))}
        <div className="w-px h-5 bg-zinc-700 mx-1" />
        <button
          onClick={resetView}
          className="px-2 py-1 text-xs text-zinc-400 hover:text-zinc-200 rounded-md hover:bg-zinc-700 transition-colors"
        >
          {Math.round(scale * 100)}%
        </button>
      </div>

      {/* Export button */}
      {html && (
        <button
          onClick={handleExport}
          className="absolute top-4 right-4 z-10 flex items-center gap-2 bg-zinc-800/90 backdrop-blur rounded-lg border border-zinc-700 px-3 py-1.5 text-sm text-zinc-300 hover:text-white hover:bg-zinc-700/90 transition-colors"
        >
          {copied ? (
            <>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M13.5 4.5L6 12L2.5 8.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Copied
            </>
          ) : (
            <>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="5.5" y="5.5" width="8" height="8" rx="1.5" />
                <path d="M10.5 5.5V3.5C10.5 2.67 9.83 2 9 2H3.5C2.67 2 2 2.67 2 3.5V9C2 9.83 2.67 10.5 3.5 10.5H5.5" />
              </svg>
              Export HTML
            </>
          )}
        </button>
      )}

      {/* Pan/zoom canvas */}
      <div
        data-canvas="true"
        className="w-full h-full overflow-hidden cursor-grab active:cursor-grabbing"
        onWheel={handlers.onWheel}
        onPointerDown={handlers.onPointerDown}
        onPointerMove={handlers.onPointerMove}
        onPointerUp={handlers.onPointerUp}
      >
        <div
          className="w-full h-full flex items-center justify-center"
          style={{
            transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})`,
            transformOrigin: "center center",
          }}
        >
          {/* Device frame */}
          <div
            className="rounded-xl overflow-hidden shadow-2xl shadow-black/50 bg-zinc-900 border border-zinc-700"
            style={{ width: w, height: h + 36 }}
          >
            <div className="h-9 bg-zinc-800 flex items-center px-3 gap-2 border-b border-zinc-700">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-500/70" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
                <div className="w-3 h-3 rounded-full bg-green-500/70" />
              </div>
              <div className="flex-1 mx-2 h-5 rounded-md bg-zinc-700/50 flex items-center justify-center">
                <span className="text-[10px] text-zinc-500">preview</span>
              </div>
            </div>
            <div style={{ width: w, height: h }} className="overflow-hidden bg-white">
              {html ? (
                <iframe
                  srcDoc={html}
                  sandbox="allow-scripts"
                  title="Design preview"
                  className="w-full h-full border-0"
                  style={{ width: w, height: h }}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-zinc-100">
                  <p className="text-zinc-400 text-sm">Your design will appear here</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
