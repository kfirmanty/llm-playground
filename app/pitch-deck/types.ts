export type PresentationMode = "startup" | "business" | "product" | "educational";

export type Slide = {
  id: string;
  index: number;
  title: string;
  html: string;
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
  | { type: "slides"; slides: { title: string; html: string }[] }
  | { type: "question"; question: string };
