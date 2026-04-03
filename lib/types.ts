export type Role = "user" | "assistant";

export type Message = {
  id: string;
  role: Role;
  content: string;
  isHtml?: boolean;
};

export type ViewportSize = "desktop" | "tablet" | "mobile";

export type DesignMode = "creative" | "business" | "gaming" | "minimal";

export type GenerateRequest = {
  messages: { role: Role; content: string }[];
  mode: DesignMode;
  model?: string;
  currentHtml?: string;
};

export type GenerateResponse =
  | { type: "html"; html: string }
  | { type: "question"; question: string };
