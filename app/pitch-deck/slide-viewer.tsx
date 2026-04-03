"use client";

import { useState, useCallback } from "react";
import { Presentation } from "./types";
import { SLIDE_WIDTH, SLIDE_HEIGHT } from "./constants";
import { wrapSlideHtml } from "./slide-frame";

export function SlideViewer({
  presentation,
  currentSlideIndex,
  onPrev,
  onNext,
}: {
  presentation: Presentation | null;
  currentSlideIndex: number;
  onPrev: () => void;
  onNext: () => void;
}) {
  const [copied, setCopied] = useState<string | null>(null);

  const currentSlide = presentation?.slides[currentSlideIndex];
  const totalSlides = presentation?.slides.length ?? 0;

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

          {/* Export buttons */}
          <div className="absolute top-4 right-4 z-10 flex gap-2">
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
                sandbox="allow-scripts"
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
        </>
      )}
    </div>
  );
}
