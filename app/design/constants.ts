export type ViewportSize = "desktop" | "tablet" | "mobile";

export const VIEWPORTS = {
  desktop: { w: 1440, h: 900 },
  tablet: { w: 768, h: 1024 },
  mobile: { w: 375, h: 812 },
} as const;

export const ZOOM_MIN = 0.1;
export const ZOOM_MAX = 3;
export const ZOOM_STEP = 0.001;
