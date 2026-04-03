import { SLIDE_WIDTH, SLIDE_HEIGHT } from "./constants";

export function wrapSlideHtml(
  slide: { title: string; html: string },
  slideIndex: number,
  totalSlides: number
): string {
  return `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body {
    width: ${SLIDE_WIDTH}px;
    height: ${SLIDE_HEIGHT}px;
    font-family: system-ui, -apple-system, 'Segoe UI', sans-serif;
    overflow: hidden;
    -webkit-font-smoothing: antialiased;
  }
  .slide-content {
    width: 100%;
    height: 100%;
    padding: 60px 80px;
    position: relative;
  }
  .slide-number {
    position: absolute;
    bottom: 24px;
    right: 40px;
    font-size: 13px;
    color: rgba(0,0,0,0.25);
    font-family: system-ui, sans-serif;
  }
</style>
</head>
<body>
  <div class="slide-content">
    ${slide.html}
    <div class="slide-number">${slideIndex + 1} / ${totalSlides}</div>
  </div>
</body>
</html>`;
}
