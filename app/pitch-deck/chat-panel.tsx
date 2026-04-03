"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { Message, DebugInfo } from "@/lib/types";
import { GROQ_MODELS } from "@/lib/llm/groq";
import { PresentationMode } from "./types";
import { PRESENTATION_MODES } from "./prompts";
import { DebugPanel } from "@/app/components/debug-panel";

export function ChatPanel({
  messages,
  isGenerating,
  error,
  mode,
  onModeChange,
  model,
  onModelChange,
  onSend,
  ragEnabled,
  onToggleRag,
  lastDebug,
}: {
  messages: Message[];
  isGenerating: boolean;
  error: string | null;
  mode: PresentationMode;
  onModeChange: (mode: PresentationMode) => void;
  model: string;
  onModelChange: (model: string) => void;
  onSend: (text: string) => void;
  ragEnabled: boolean;
  onToggleRag: (enabled: boolean) => void;
  lastDebug: DebugInfo | null;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, isGenerating]);

  return (
    <div className="flex flex-col h-full bg-zinc-900">
      <div className="px-4 py-3 border-b border-zinc-800">
        <h1 className="text-base font-semibold text-zinc-100">Pitch Deck Builder</h1>
        <p className="text-xs text-zinc-500">Describe your presentation to get started</p>
      </div>

      {/* Mode selector */}
      <div className="flex gap-1.5 px-4 py-2 border-b border-zinc-800 overflow-x-auto">
        {PRESENTATION_MODES.map((m) => (
          <button
            key={m.id}
            onClick={() => onModeChange(m.id)}
            className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              mode === m.id
                ? "bg-cyan-600 text-white"
                : "bg-zinc-800 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-700"
            }`}
            title={m.description}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Model selector */}
      <div className="px-4 py-2 border-b border-zinc-800">
        <label className="text-[10px] uppercase tracking-wider text-zinc-500 mb-1 block">Model</label>
        <select
          value={model}
          onChange={(e) => onModelChange(e.target.value)}
          className="w-full bg-zinc-800 text-zinc-200 text-xs rounded-lg px-2.5 py-1.5 border border-zinc-700 focus:outline-none focus:ring-1 focus:ring-cyan-500 cursor-pointer"
        >
          {GROQ_MODELS.map((m) => (
            <option key={m.id} value={m.id}>{m.label} — {m.description}</option>
          ))}
        </select>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 && (
          <div className="flex items-center justify-center h-full">
            <p className="text-sm text-zinc-600 text-center">
              Describe your presentation topic.
              <br />
              <span className="text-zinc-700">
                e.g. &quot;A pitch deck for a SaaS analytics startup raising $5M&quot;
              </span>
            </p>
          </div>
        )}
        {messages.map((msg) => {
          const isUser = msg.role === "user";
          return (
            <div key={msg.id} className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                  isUser
                    ? "bg-cyan-700 text-white rounded-br-md"
                    : "bg-zinc-800 text-zinc-200 rounded-bl-md"
                }`}
              >
                {msg.isHtml ? (
                  <span className="flex items-center gap-2 text-emerald-400">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <path d="M13.5 4.5L6 12L2.5 8.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    {msg.content}
                  </span>
                ) : (
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                )}
              </div>
            </div>
          );
        })}
        {isGenerating && (
          <div className="flex justify-start">
            <div className="bg-zinc-800 rounded-2xl rounded-bl-md px-4 py-2.5 text-sm text-cyan-400 animate-pulse">
              Generating slides...
            </div>
          </div>
        )}
        {error && (
          <div className="flex justify-start">
            <div className="bg-red-950/50 border border-red-800 rounded-2xl rounded-bl-md px-4 py-2.5 text-sm text-red-400">
              {error}
            </div>
          </div>
        )}
      </div>

      <ChatInput onSend={onSend} disabled={isGenerating} />
      <DebugPanel debug={lastDebug} ragEnabled={ragEnabled} onToggleRag={onToggleRag} />
    </div>
  );
}

function ChatInput({ onSend, disabled }: { onSend: (text: string) => void; disabled: boolean }) {
  const [text, setText] = useState("");

  const handleSubmit = useCallback(() => {
    const trimmed = text.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setText("");
  }, [text, disabled, onSend]);

  return (
    <div className="flex gap-2 p-4 border-t border-zinc-800">
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSubmit();
          }
        }}
        placeholder="Describe your presentation..."
        disabled={disabled}
        rows={2}
        className="flex-1 resize-none rounded-lg bg-zinc-800 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-cyan-500 disabled:opacity-50"
      />
      <button
        onClick={handleSubmit}
        disabled={disabled || !text.trim()}
        className="self-end rounded-lg bg-cyan-600 px-4 py-2 text-sm font-medium text-white hover:bg-cyan-500 disabled:opacity-40 transition-colors"
      >
        Send
      </button>
    </div>
  );
}
