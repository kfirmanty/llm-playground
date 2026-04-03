export type PresentationMode = "startup" | "business" | "product" | "educational";

export type ImagePlaceholder = {
  id: string;
  prompt: string;
  maxWidth: string;
  maxHeight: string;
  base64: string | null;
  isGenerating: boolean;
};

export type Slide = {
  id: string;
  index: number;
  title: string;
  html: string;
  images: ImagePlaceholder[];
};

export type Presentation = {
  slides: Slide[];
  mode: PresentationMode;
  topic: string;
};

export type SlideGenerateRequest = {
  systemPrompt: string;
  messages: { role: "user" | "assistant"; content: string }[];
  model?: string;
};

export type SlideGenerateResponse =
  | { type: "slides"; slides: { title: string; html: string; images: { id: string; prompt: string; maxWidth: string; maxHeight: string }[] }[] }
  | { type: "question"; question: string };
