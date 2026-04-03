"use client";

import { useState, useCallback } from "react";
import { Message, DesignMode, GenerateResponse } from "@/lib/types";

export function useChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentHtml, setCurrentHtml] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<DesignMode>("creative");
  const [model, setModel] = useState("moonshotai/kimi-k2-instruct");

  const sendMessage = useCallback(
    async (text: string) => {
      setError(null);
      const userMessage: Message = {
        id: crypto.randomUUID(),
        role: "user",
        content: text,
      };

      setMessages((prev) => [...prev, userMessage]);
      setIsGenerating(true);

      try {
        // Strip all HTML messages from history — the current design is sent
        // separately and compressed server-side to stay within token limits
        const allMessages = [...messages, userMessage];
        const apiMessages = allMessages
          .filter((m) => !m.isHtml)
          .map((m) => ({ role: m.role, content: m.content }));

        const response = await fetch("/api/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: apiMessages,
            mode,
            model,
            currentHtml: currentHtml ?? undefined,
          }),
        });

        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.error || `HTTP ${response.status}`);
        }

        const data: GenerateResponse = await response.json();

        if (data.type === "question") {
          const assistantMessage: Message = {
            id: crypto.randomUUID(),
            role: "assistant",
            content: data.question,
          };
          setMessages((prev) => [...prev, assistantMessage]);
        } else {
          const assistantMessage: Message = {
            id: crypto.randomUUID(),
            role: "assistant",
            content: data.html,
            isHtml: true,
          };
          setMessages((prev) => [...prev, assistantMessage]);
          setCurrentHtml(data.html);
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : "Something went wrong";
        setError(message);
      } finally {
        setIsGenerating(false);
      }
    },
    [messages, mode, model]
  );

  return { messages, isGenerating, currentHtml, error, mode, setMode, model, setModel, sendMessage };
}
