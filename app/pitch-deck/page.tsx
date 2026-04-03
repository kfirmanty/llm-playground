"use client";

import { usePresentation } from "./use-presentation";
import { ChatPanel } from "./chat-panel";
import { SlideViewer } from "./slide-viewer";
import { SlideThumbnails } from "./slide-thumbnails";

export default function PitchDeckPage() {
  const {
    messages, isGenerating, presentation, currentSlideIndex, error,
    mode, setMode, model, setModel,
    sendMessage, goToSlide, nextSlide, prevSlide,
    generateImage, generateAllImages, updateImagePrompt,
    ragEnabled, setRagEnabled, lastDebug,
  } = usePresentation();

  return (
    <div className="h-full grid grid-cols-[400px_1fr]">
      <div className="flex flex-col h-full border-r border-zinc-800">
        <div className="flex-1 overflow-hidden">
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
        </div>
        <SlideThumbnails
          presentation={presentation}
          currentIndex={currentSlideIndex}
          onSelect={goToSlide}
        />
      </div>
      <SlideViewer
        presentation={presentation}
        currentSlideIndex={currentSlideIndex}
        onPrev={prevSlide}
        onNext={nextSlide}
        onGenerateImage={generateImage}
        onGenerateAllImages={generateAllImages}
        onUpdateImagePrompt={updateImagePrompt}
      />
    </div>
  );
}
