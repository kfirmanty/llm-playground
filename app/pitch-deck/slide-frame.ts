import { ImagePlaceholder } from "./types";

function replacePlaceholders(html: string, images: ImagePlaceholder[]): string {
  let imageIndex = 0;
  return html.replace(/<<IMG:(.*?)>>/g, () => {
    const img = images[imageIndex++];
    if (!img) return "";

    const constraint = `max-width:${img.maxWidth};max-height:${img.maxHeight}`;

    if (img.base64) {
      return `<img src="${img.base64}" style="${constraint};width:100%;height:auto;border-radius:8px;display:block;object-fit:contain" />`;
    }

    if (img.isGenerating) {
      return `<div style="${constraint};width:100%;aspect-ratio:16/9;background:#f0f0f0;border-radius:8px;display:flex;align-items:center;justify-content:center;border:2px dashed #ccc">
        <div style="text-align:center;color:#888">
          <div style="font-size:2vw;margin-bottom:0.5vh;animation:spin 1s linear infinite">&#x23F3;</div>
          <div style="font-size:1.2vw">Generating image...</div>
        </div>
      </div>
      <style>@keyframes spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}</style>`;
    }

    const escapedPrompt = img.prompt.replace(/'/g, "\\'").replace(/"/g, "&quot;");
    return `<div style="${constraint};width:100%;aspect-ratio:16/9;background:linear-gradient(135deg,#f8f9fa,#e9ecef);border-radius:8px;display:flex;align-items:center;justify-content:center;border:2px dashed #adb5bd;cursor:default">
      <div style="text-align:center;padding:1.5vw;max-width:80%">
        <div style="font-size:2.5vw;margin-bottom:1vh">&#x1F5BC;&#xFE0F;</div>
        <div style="font-size:1.1vw;color:#666;margin-bottom:1.2vh;line-height:1.4">${img.prompt.length > 80 ? img.prompt.slice(0, 80) + "..." : img.prompt}</div>
        <div style="display:flex;gap:0.5vw;justify-content:center">
          <button onclick="window.parent.postMessage({type:'generate-image',id:'${img.id}',prompt:'${escapedPrompt}'},'*')" style="padding:0.4vw 1.2vw;border-radius:0.4vw;border:none;background:#0891b2;color:white;font-size:1.1vw;font-weight:600;cursor:pointer">Generate</button>
          <button onclick="window.parent.postMessage({type:'edit-prompt',id:'${img.id}',prompt:'${escapedPrompt}'},'*')" style="padding:0.4vw 1.2vw;border-radius:0.4vw;border:1px solid #ccc;background:white;color:#333;font-size:1.1vw;cursor:pointer">Edit Prompt</button>
        </div>
      </div>
    </div>`;
  });
}

export function wrapSlideHtml(
  slide: { title: string; html: string; images?: ImagePlaceholder[] },
  slideIndex: number,
  totalSlides: number
): string {
  const processedHtml = replacePlaceholders(slide.html, slide.images ?? []);

  return `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body {
    width: 100%;
    height: 100%;
    overflow: hidden;
    font-family: system-ui, -apple-system, 'Segoe UI', sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  .slide-number {
    position: fixed;
    bottom: 8px;
    right: 16px;
    font-size: 11px;
    color: rgba(0,0,0,0.2);
    pointer-events: none;
    z-index: 10;
  }
</style>
</head>
<body>
  ${processedHtml}
  <div class="slide-number">${slideIndex + 1} / ${totalSlides}</div>
</body>
</html>`;
}
