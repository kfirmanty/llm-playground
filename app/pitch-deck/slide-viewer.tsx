"use client";

import { useState, useCallback, useEffect } from "react";
import { Presentation } from "./types";
import { SLIDE_WIDTH, SLIDE_HEIGHT } from "./constants";
import { wrapSlideHtml } from "./slide-frame";

export function SlideViewer({
  presentation,
  currentSlideIndex,
  onPrev,
  onNext,
  onGenerateImage,
  onGenerateAllImages,
  onUpdateImagePrompt,
}: {
  presentation: Presentation | null;
  currentSlideIndex: number;
  onPrev: () => void;
  onNext: () => void;
  onGenerateImage: (slideId: string, imageId: string, prompt?: string) => void;
  onGenerateAllImages: () => void;
  onUpdateImagePrompt: (slideId: string, imageId: string, newPrompt: string) => void;
}) {
  const [copied, setCopied] = useState<string | null>(null);
  const [editingImage, setEditingImage] = useState<{ id: string; prompt: string } | null>(null);

  const currentSlide = presentation?.slides[currentSlideIndex];
  const totalSlides = presentation?.slides.length ?? 0;
  const totalPendingImages = presentation?.slides.reduce(
    (n, s) => n + s.images.filter((img) => !img.base64 && !img.isGenerating).length, 0
  ) ?? 0;

  // Listen for postMessage from iframe placeholders
  useEffect(() => {
    function handleMessage(event: MessageEvent) {
      const { type, id, prompt } = event.data ?? {};
      if (!currentSlide) return;

      if (type === "generate-image") {
        onGenerateImage(currentSlide.id, id, prompt);
      } else if (type === "edit-prompt") {
        setEditingImage({ id, prompt });
      }
    }
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [currentSlide, onGenerateImage]);

  const handleCopy = useCallback(
    (which: "current" | "all") => {
      if (!presentation) return;
      const html =
        which === "current" && currentSlide
          ? wrapSlideHtml(currentSlide, currentSlideIndex, totalSlides)
          : presentation.slides
              .map((s, i) => wrapSlideHtml(s, i, totalSlides))
              .join("\n\n<!-- SLIDE BREAK -->\n\n");
      navigator.clipboard.writeText(html).then(() => {
        setCopied(which);
        setTimeout(() => setCopied(null), 2000);
      });
    },
    [presentation, currentSlide, currentSlideIndex, totalSlides]
  );

  const handleEditSubmit = useCallback(() => {
    if (!editingImage || !currentSlide) return;
    onUpdateImagePrompt(currentSlide.id, editingImage.id, editingImage.prompt);
    onGenerateImage(currentSlide.id, editingImage.id, editingImage.prompt);
    setEditingImage(null);
  }, [editingImage, currentSlide, onUpdateImagePrompt, onGenerateImage]);

  return (
    <div className="relative w-full h-full bg-zinc-950 flex items-center justify-center">
      {/* Dot grid */}
      <div
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: "radial-gradient(circle, #525252 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />

      {!presentation ? (
        <p className="text-zinc-600 text-sm">Your slides will appear here</p>
      ) : (
        <>
          {/* Slide counter */}
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 bg-zinc-800/90 backdrop-blur rounded-lg border border-zinc-700 px-3 py-1.5 text-xs text-zinc-300">
            Slide {currentSlideIndex + 1} of {totalSlides}
          </div>

          {/* Toolbar */}
          <div className="absolute top-4 right-4 z-10 flex gap-2">
            {totalPendingImages > 0 && (
              <button
                onClick={onGenerateAllImages}
                className="bg-cyan-700/90 backdrop-blur rounded-lg border border-cyan-600 px-3 py-1.5 text-xs text-white hover:bg-cyan-600 transition-colors"
              >
                Generate All Images ({totalPendingImages})
              </button>
            )}
            <button
              onClick={() => handleCopy("current")}
              className="bg-zinc-800/90 backdrop-blur rounded-lg border border-zinc-700 px-3 py-1.5 text-xs text-zinc-300 hover:text-white hover:bg-zinc-700/90 transition-colors"
            >
              {copied === "current" ? "Copied!" : "Copy Slide"}
            </button>
            <button
              onClick={() => handleCopy("all")}
              className="bg-zinc-800/90 backdrop-blur rounded-lg border border-zinc-700 px-3 py-1.5 text-xs text-zinc-300 hover:text-white hover:bg-zinc-700/90 transition-colors"
            >
              {copied === "all" ? "Copied!" : "Copy All"}
            </button>
          </div>

          {/* Slide iframe */}
          <div
            className="relative rounded-xl overflow-hidden shadow-2xl shadow-black/50 border border-zinc-700"
            style={{
              width: "min(85%, 960px)",
              aspectRatio: `${SLIDE_WIDTH} / ${SLIDE_HEIGHT}`,
            }}
          >
            {currentSlide && (
              <iframe
                srcDoc={wrapSlideHtml(currentSlide, currentSlideIndex, totalSlides)}
                sandbox="allow-scripts allow-same-origin"
                title={`Slide ${currentSlideIndex + 1}`}
                className="w-full h-full border-0 bg-white"
              />
            )}
          </div>

          {/* Prev arrow */}
          {currentSlideIndex > 0 && (
            <button
              onClick={onPrev}
              className="absolute left-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 flex items-center justify-center rounded-full bg-zinc-800/80 backdrop-blur border border-zinc-700 text-zinc-300 hover:text-white hover:bg-zinc-700 transition-colors"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>
          )}

          {/* Next arrow */}
          {currentSlideIndex < totalSlides - 1 && (
            <button
              onClick={onNext}
              className="absolute right-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 flex items-center justify-center rounded-full bg-zinc-800/80 backdrop-blur border border-zinc-700 text-zinc-300 hover:text-white hover:bg-zinc-700 transition-colors"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>
          )}

          {/* Edit prompt overlay */}
          {editingImage && (
            <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/60 backdrop-blur-sm">
              <div className="bg-zinc-900 border border-zinc-700 rounded-xl p-5 w-[480px] space-y-3">
                <h3 className="text-sm font-semibold text-zinc-200">Edit Image Prompt</h3>
                <textarea
                  value={editingImage.prompt}
                  onChange={(e) => setEditingImage({ ...editingImage, prompt: e.target.value })}
                  rows={3}
                  className="w-full resize-none rounded-lg bg-zinc-800 px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                />
                <div className="flex justify-end gap-2">
                  <button
                    onClick={() => setEditingImage(null)}
                    className="px-4 py-1.5 text-xs text-zinc-400 hover:text-zinc-200 rounded-lg border border-zinc-700 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleEditSubmit}
                    className="px-4 py-1.5 text-xs text-white bg-cyan-600 hover:bg-cyan-500 rounded-lg transition-colors"
                  >
                    Generate
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
