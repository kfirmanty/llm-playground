"use client";

import { DeviceFrame } from "./device-frame";

export function CanvasViewport({
  html,
  width,
  height,
  scale,
  offset,
  handlers,
}: {
  html: string | null;
  width: number;
  height: number;
  scale: number;
  offset: { x: number; y: number };
  handlers: {
    onWheel: (e: React.WheelEvent) => void;
    onPointerDown: (e: React.PointerEvent) => void;
    onPointerMove: (e: React.PointerEvent) => void;
    onPointerUp: () => void;
  };
}) {
  return (
    <div
      data-canvas="true"
      className="w-full h-full overflow-hidden cursor-grab active:cursor-grabbing"
      onWheel={handlers.onWheel}
      onPointerDown={handlers.onPointerDown}
      onPointerMove={handlers.onPointerMove}
      onPointerUp={handlers.onPointerUp}
    >
      <div
        className="w-full h-full flex items-center justify-center"
        style={{
          transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})`,
          transformOrigin: "center center",
        }}
      >
        <DeviceFrame width={width} height={height}>
          {html ? (
            <iframe
              srcDoc={html}
              sandbox="allow-scripts"
              title="Design preview"
              className="w-full h-full border-0"
              style={{ width, height }}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-zinc-100">
              <p className="text-zinc-400 text-sm">Your design will appear here</p>
            </div>
          )}
        </DeviceFrame>
      </div>
    </div>
  );
}
