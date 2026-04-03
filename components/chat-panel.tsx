"use client";

import { useEffect, useRef } from "react";
import { Message, DesignMode } from "@/lib/types";
import { ChatMessage } from "./chat-message";
import { ChatInput } from "./chat-input";
import { ModeSelector } from "./mode-selector";
import { ModelSelector } from "./model-selector";

export function ChatPanel({
  messages,
  isGenerating,
  error,
  mode,
  onModeChange,
  model,
  onModelChange,
  onSend,
}: {
  messages: Message[];
  isGenerating: boolean;
  error: string | null;
  mode: DesignMode;
  onModeChange: (mode: DesignMode) => void;
  model: string;
  onModelChange: (model: string) => void;
  onSend: (text: string) => void;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, isGenerating]);

  return (
    <div className="flex flex-col h-full bg-zinc-900 border-r border-zinc-800">
      <div className="px-4 py-3 border-b border-zinc-800">
        <h1 className="text-base font-semibold text-zinc-100">Design AI</h1>
        <p className="text-xs text-zinc-500">
          Describe your design to get started
        </p>
      </div>

      <ModeSelector active={mode} onSelect={onModeChange} />
      <ModelSelector active={model} onSelect={onModelChange} />

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 && (
          <div className="flex items-center justify-center h-full">
            <p className="text-sm text-zinc-600 text-center">
              Tell me what you&apos;d like to design.
              <br />
              <span className="text-zinc-700">
                e.g. &quot;A landing page for a coffee shop&quot;
              </span>
            </p>
          </div>
        )}
        {messages.map((message) => (
          <ChatMessage key={message.id} message={message} />
        ))}
        {isGenerating && (
          <div className="flex justify-start">
            <div className="bg-zinc-800 rounded-2xl rounded-bl-md px-4 py-2.5 text-sm text-indigo-400">
              <span className="inline-flex items-center gap-2">
                <span className="animate-pulse">Designing...</span>
              </span>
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
    </div>
  );
}
