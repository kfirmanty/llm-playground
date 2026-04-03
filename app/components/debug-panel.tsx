"use client";

import { useState } from "react";
import { DebugInfo } from "@/lib/types";

export function DebugPanel({
  debug,
  ragEnabled,
  onToggleRag,
}: {
  debug: DebugInfo | null;
  ragEnabled: boolean;
  onToggleRag: (enabled: boolean) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [showContext, setShowContext] = useState(false);
  const [showPrompt, setShowPrompt] = useState(false);

  return (
    <div className="border-t border-zinc-800 bg-zinc-950">
      {/* Header bar — always visible */}
      <div className="flex items-center justify-between px-4 py-2">
        <button
          onClick={() => setExpanded(!expanded)}
          className="text-[10px] uppercase tracking-wider text-zinc-500 hover:text-zinc-300 transition-colors"
        >
          Debug {expanded ? "▼" : "▶"}
        </button>
        <label className="flex items-center gap-2 cursor-pointer">
          <span className="text-[10px] uppercase tracking-wider text-zinc-500">RAG</span>
          <button
            onClick={() => onToggleRag(!ragEnabled)}
            className={`relative w-8 h-4 rounded-full transition-colors ${
              ragEnabled ? "bg-cyan-600" : "bg-zinc-700"
            }`}
          >
            <div
              className={`absolute top-0.5 w-3 h-3 rounded-full bg-white transition-transform ${
                ragEnabled ? "translate-x-4" : "translate-x-0.5"
              }`}
            />
          </button>
        </label>
      </div>

      {/* Expanded debug info */}
      {expanded && debug && (
        <div className="px-4 pb-3 space-y-2 text-[11px] font-mono text-zinc-500">
          {/* Token estimates */}
          <div className="flex gap-4">
            <span>sys: {debug.tokenEstimate.systemPrompt}t</span>
            <span>msg: {debug.tokenEstimate.messages}t</span>
            <span className={debug.ragContext.length > 0 ? "text-cyan-500" : ""}>
              rag: {debug.tokenEstimate.ragContext}t
            </span>
            <span className="text-zinc-300 font-semibold">
              total: {debug.tokenEstimate.total}t
            </span>
          </div>

          {/* RAG context */}
          {debug.ragContext.length > 0 && (
            <div>
              <button
                onClick={() => setShowContext(!showContext)}
                className="text-cyan-500 hover:text-cyan-400"
              >
                RAG context ({debug.ragContext.length} chunks) {showContext ? "▼" : "▶"}
              </button>
              {showContext && (
                <div className="mt-1 space-y-1 max-h-32 overflow-y-auto">
                  {debug.ragContext.map((chunk, i) => (
                    <div key={i} className="bg-zinc-900 rounded p-2 border border-zinc-800">
                      <span className="text-cyan-600">{(chunk.similarity * 100).toFixed(1)}%</span>
                      {" "}{chunk.content.slice(0, 150)}...
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Full prompt preview */}
          <div>
            <button
              onClick={() => setShowPrompt(!showPrompt)}
              className="text-zinc-400 hover:text-zinc-300"
            >
              Full prompt {showPrompt ? "▼" : "▶"}
            </button>
            {showPrompt && (
              <pre className="mt-1 bg-zinc-900 rounded p-2 border border-zinc-800 max-h-48 overflow-y-auto whitespace-pre-wrap text-[10px]">
                {debug.fullPromptPreview}
              </pre>
            )}
          </div>
        </div>
      )}

      {expanded && !debug && (
        <div className="px-4 pb-3 text-[11px] text-zinc-600">
          No debug data yet. Generate something first.
        </div>
      )}
    </div>
  );
}
