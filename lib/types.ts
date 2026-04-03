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
  ragEnabled?: boolean;
  ragTool?: string;
};

export type DebugInfo = {
  ragEnabled: boolean;
  ragContext: { content: string; similarity: number }[];
  tokenEstimate: {
    systemPrompt: number;
    messages: number;
    ragContext: number;
    total: number;
  };
  fullPromptPreview: string;
};

export type GenerateResponse =
  | { type: "html"; html: string }
  | { type: "question"; question: string };
