"use client";

import { useState, useCallback } from "react";
import { ViewportSize } from "@/lib/types";
import { VIEWPORTS, DEFAULT_VIEWPORT } from "@/lib/constants";
import { useCanvas } from "@/hooks/use-canvas";
import { CanvasViewport } from "./canvas-viewport";
import { ViewportControls } from "./viewport-controls";

export function DesignCanvas({ html }: { html: string | null }) {
  const [viewport, setViewport] = useState<ViewportSize>(DEFAULT_VIEWPORT);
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
      <ViewportControls
        active={viewport}
        onSelect={setViewport}
        scale={scale}
        onReset={resetView}
      />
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
      <CanvasViewport
        html={html}
        width={w}
        height={h}
        scale={scale}
        offset={offset}
        handlers={handlers}
      />
    </div>
  );
}
