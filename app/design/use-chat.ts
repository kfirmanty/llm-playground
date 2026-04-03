"use client";

import { useState, useCallback } from "react";
import { Message, GenerateResponse } from "@/lib/types";
import { DesignMode, getSystemPrompt } from "./prompts";
import { summarizeHtml } from "./html-summary";

export function useDesignChat() {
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
        const allMessages = [...messages, userMessage];
        const textMessages = allMessages
          .filter((m) => !m.isHtml)
          .map((m) => ({ role: m.role, content: m.content }));

        // If iterating on an existing design, compress it into context
        let apiMessages = textMessages;
        if (currentHtml) {
          const summary = summarizeHtml(currentHtml);
          apiMessages = [
            { role: "user" as const, content: "Here is my initial design request:" },
            textMessages[0],
            {
              role: "assistant" as const,
              content: `I generated a design with this structure:\n${summary}`,
            },
            textMessages[textMessages.length - 1],
          ];
        }

        const response = await fetch("/api/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemPrompt: getSystemPrompt(mode),
            messages: apiMessages,
            model,
          }),
        });

        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.error || `HTTP ${response.status}`);
        }

        const data: GenerateResponse = await response.json();

        const assistantMessage: Message = {
          id: crypto.randomUUID(),
          role: "assistant",
          content: data.type === "question" ? data.question : data.html,
          isHtml: data.type === "html",
        };
        setMessages((prev) => [...prev, assistantMessage]);
        if (data.type === "html") setCurrentHtml(data.html);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong");
      } finally {
        setIsGenerating(false);
      }
    },
    [messages, mode, model, currentHtml]
  );

  return {
    messages, isGenerating, currentHtml, error,
    mode, setMode, model, setModel, sendMessage,
  };
}
