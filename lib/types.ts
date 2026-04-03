export type Role = "user" | "assistant";

export type Message = {
  id: string;
  role: Role;
  content: string;
  isHtml?: boolean;
};

export type GenerateRequest = {
  systemPrompt: string;
  messages: { role: Role; content: string }[];
  currentHtml?: string;
  model?: string;
};

export type GenerateResponse =
  | { type: "html"; html: string }
  | { type: "question"; question: string };
