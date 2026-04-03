"use client";

import { ChatPanel } from "./chat-panel";
import { DesignCanvas } from "./design-canvas";
import { useDesignChat } from "./use-chat";

export default function DesignPage() {
  const {
    messages, isGenerating, currentHtml, error,
    mode, setMode, model, setModel, sendMessage,
    ragEnabled, setRagEnabled, lastDebug,
  } = useDesignChat();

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
        ragEnabled={ragEnabled}
        onToggleRag={setRagEnabled}
        lastDebug={lastDebug}
      />
      <DesignCanvas html={currentHtml} />
    </div>
  );
}
