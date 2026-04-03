"use client";

import { useState, useCallback, useRef } from "react";
import { ZOOM_MIN, ZOOM_MAX, ZOOM_STEP } from "@/lib/constants";

export function useCanvas() {
  const [scale, setScale] = useState(0.5);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const isPanning = useRef(false);
  const lastPoint = useRef({ x: 0, y: 0 });

  const onWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    setScale((prev) => {
      const next = prev - e.deltaY * ZOOM_STEP;
      return Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, next));
    });
  }, []);

  const onPointerDown = useCallback((e: React.PointerEvent) => {
    // Only pan on middle-click or when clicking the background
    if (e.button === 1 || (e.target as HTMLElement).dataset.canvas) {
      isPanning.current = true;
      lastPoint.current = { x: e.clientX, y: e.clientY };
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
    }
  }, []);

  const onPointerMove = useCallback((e: React.PointerEvent) => {
    if (!isPanning.current) return;
    const dx = e.clientX - lastPoint.current.x;
    const dy = e.clientY - lastPoint.current.y;
    lastPoint.current = { x: e.clientX, y: e.clientY };
    setOffset((prev) => ({ x: prev.x + dx, y: prev.y + dy }));
  }, []);

  const onPointerUp = useCallback(() => {
    isPanning.current = false;
  }, []);

  const resetView = useCallback(() => {
    setScale(0.5);
    setOffset({ x: 0, y: 0 });
  }, []);

  return {
    scale,
    offset,
    resetView,
    handlers: { onWheel, onPointerDown, onPointerMove, onPointerUp },
  };
}
