import { Presentation } from "./types";

export function summarizeDeck(presentation: Presentation): string {
  return presentation.slides
    .map((slide, i) => {
      const text = slide.html
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 120);
      return `Slide ${i + 1}: "${slide.title}" — ${text}...`;
    })
    .join("\n");
}
