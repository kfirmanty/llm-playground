"use client";

import { useState, useCallback } from "react";
import { Message } from "@/lib/types";
import { Slide, Presentation, PresentationMode, SlideGenerateResponse } from "./types";
import { getSystemPrompt } from "./prompts";
import { summarizeDeck } from "./slide-summary";

export function usePresentation() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [presentation, setPresentation] = useState<Presentation | null>(null);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<PresentationMode>("startup");
  const [model, setModel] = useState("moonshotai/kimi-k2-instruct");

  const goToSlide = useCallback((index: number) => {
    setCurrentSlideIndex(index);
  }, []);

  const nextSlide = useCallback(() => {
    setCurrentSlideIndex((i) =>
      presentation ? Math.min(i + 1, presentation.slides.length - 1) : 0
    );
  }, [presentation]);

  const prevSlide = useCallback(() => {
    setCurrentSlideIndex((i) => Math.max(i - 1, 0));
  }, []);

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
        let apiMessages: { role: "user" | "assistant"; content: string }[];

        if (presentation) {
          // Iterating: compressed context
          const summary = summarizeDeck(presentation);
          apiMessages = [
            { role: "user", content: `Original request: ${presentation.topic}` },
            { role: "assistant", content: `I generated a presentation with these slides:\n${summary}` },
            { role: "user", content: text },
          ];
        } else {
          apiMessages = [{ role: "user", content: text }];
        }

        const response = await fetch("/api/pitch-deck/generate", {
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

        const data: SlideGenerateResponse = await response.json();

        if (data.type === "question") {
          setMessages((prev) => [
            ...prev,
            { id: crypto.randomUUID(), role: "assistant", content: data.question },
          ]);
        } else {
          const slides: Slide[] = data.slides.map((s, i) => ({
            id: crypto.randomUUID(),
            index: i,
            title: s.title,
            html: s.html,
          }));
          const newPresentation: Presentation = {
            slides,
            mode,
            topic: presentation?.topic ?? text,
          };
          setPresentation(newPresentation);
          setCurrentSlideIndex((prev) => Math.min(prev, slides.length - 1));
          setMessages((prev) => [
            ...prev,
            {
              id: crypto.randomUUID(),
              role: "assistant",
              content: `Generated ${slides.length} slides.`,
              isHtml: true,
            },
          ]);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong");
      } finally {
        setIsGenerating(false);
      }
    },
    [messages, presentation, mode, model]
  );

  return {
    messages, isGenerating, presentation, currentSlideIndex, error,
    mode, setMode, model, setModel,
    sendMessage, goToSlide, nextSlide, prevSlide,
  };
}
