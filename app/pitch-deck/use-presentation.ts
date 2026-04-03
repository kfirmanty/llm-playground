"use client";

import { useState, useCallback } from "react";
import { Message, DebugInfo } from "@/lib/types";
import { Slide, Presentation, PresentationMode, SlideGenerateResponse, ImagePlaceholder } from "./types";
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
  const [ragEnabled, setRagEnabled] = useState(false);
  const [lastDebug, setLastDebug] = useState<DebugInfo | null>(null);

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
            ragEnabled,
          }),
        });

        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.error || `HTTP ${response.status}`);
        }

        const data = await response.json() as SlideGenerateResponse & { debug?: DebugInfo };
        if (data.debug) {
          setLastDebug(data.debug);
          console.log("[PitchDeck] Debug:", data.debug);
        }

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
            images: s.images.map((img) => ({
              ...img,
              base64: null,
              isGenerating: false,
            })),
          }));
          const newPresentation: Presentation = {
            slides,
            mode,
            topic: presentation?.topic ?? text,
          };
          setPresentation(newPresentation);
          setCurrentSlideIndex((prev) => Math.min(prev, slides.length - 1));

          const imgCount = slides.reduce((n, s) => n + s.images.length, 0);
          setMessages((prev) => [
            ...prev,
            {
              id: crypto.randomUUID(),
              role: "assistant",
              content: `Generated ${slides.length} slides${imgCount > 0 ? ` with ${imgCount} image placeholder${imgCount > 1 ? "s" : ""}` : ""}.`,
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

  // Update a specific image placeholder within the presentation
  function updateImage(
    slideId: string,
    imageId: string,
    updater: (img: ImagePlaceholder) => ImagePlaceholder
  ) {
    setPresentation((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        slides: prev.slides.map((slide) =>
          slide.id === slideId
            ? { ...slide, images: slide.images.map((img) => (img.id === imageId ? updater(img) : img)) }
            : slide
        ),
      };
    });
  }

  const generateImage = useCallback(
    async (slideId: string, imageId: string, customPrompt?: string) => {
      if (!presentation) return;

      const slide = presentation.slides.find((s) => s.id === slideId);
      const image = slide?.images.find((img) => img.id === imageId);
      if (!image) return;

      const prompt = customPrompt ?? image.prompt;

      // Mark as generating
      updateImage(slideId, imageId, (img) => ({
        ...img,
        prompt,
        isGenerating: true,
      }));

      try {
        const response = await fetch("/api/pitch-deck/image", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt }),
        });

        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.error || `HTTP ${response.status}`);
        }

        const { base64 } = await response.json();

        updateImage(slideId, imageId, (img) => ({
          ...img,
          base64,
          isGenerating: false,
        }));
      } catch (err) {
        updateImage(slideId, imageId, (img) => ({
          ...img,
          isGenerating: false,
        }));
        setError(err instanceof Error ? err.message : "Image generation failed");
      }
    },
    [presentation]
  );

  const generateAllImages = useCallback(async () => {
    if (!presentation) return;

    // Collect all unfilled placeholders
    const pending: { slideId: string; imageId: string }[] = [];
    for (const slide of presentation.slides) {
      for (const img of slide.images) {
        if (!img.base64 && !img.isGenerating) {
          pending.push({ slideId: slide.id, imageId: img.id });
        }
      }
    }

    // Generate sequentially to avoid rate limits
    for (const { slideId, imageId } of pending) {
      await generateImage(slideId, imageId);
    }
  }, [presentation, generateImage]);

  const updateImagePrompt = useCallback(
    (slideId: string, imageId: string, newPrompt: string) => {
      updateImage(slideId, imageId, (img) => ({
        ...img,
        prompt: newPrompt,
        base64: null, // clear old image since prompt changed
      }));
    },
    []
  );

  return {
    messages, isGenerating, presentation, currentSlideIndex, error,
    mode, setMode, model, setModel,
    sendMessage, goToSlide, nextSlide, prevSlide,
    generateImage, generateAllImages, updateImagePrompt,
    ragEnabled, setRagEnabled, lastDebug,
  };
}
