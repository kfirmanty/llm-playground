"use client";

import { ChatPanel } from "@/components/chat-panel";
import { DesignCanvas } from "@/components/design-canvas";
import { useChat } from "@/hooks/use-chat";

export default function Home() {
  const {
    messages, isGenerating, currentHtml, error,
    mode, setMode, model, setModel, sendMessage,
  } = useChat();

  return (
    <div className="h-full grid grid-cols-[400px_1fr]">
      <ChatPanel
        messages={messages}
        isGenerating={isGenerating}
        error={error}
        mode={mode}
        onModeChange={setMode}
        model={model}
        onModelChange={setModel}
        onSend={sendMessage}
      />
      <DesignCanvas html={currentHtml} />
    </div>
  );
}
