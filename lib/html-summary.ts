/**
 * Compresses a full HTML document into a compact structural summary
 * that preserves enough context for the LLM to iterate on the design
 * while fitting within tight token budgets.
 */
export function summarizeHtml(html: string): string {
  const sections: string[] = [];

  // Extract title
  const titleMatch = html.match(/<title>(.*?)<\/title>/s);
  if (titleMatch) sections.push(`Title: ${titleMatch[1].trim()}`);

  // Extract CSS custom properties
  const rootMatch = html.match(/:root\s*\{([^}]+)\}/);
  if (rootMatch) {
    const vars = rootMatch[1]
      .split(";")
      .map((v) => v.trim())
      .filter(Boolean)
      .join("; ");
    sections.push(`CSS vars: ${vars}`);
  }

  // Extract keyframe animation names
  const keyframes = [...html.matchAll(/@keyframes\s+(\w+)/g)].map((m) => m[1]);
  if (keyframes.length) sections.push(`Animations: ${keyframes.join(", ")}`);

  // Extract class names from CSS
  const classNames = [...html.matchAll(/\.([a-zA-Z][\w-]*)\s*[{,]/g)]
    .map((m) => m[1])
    .filter((v, i, a) => a.indexOf(v) === i);
  if (classNames.length) sections.push(`CSS classes: ${classNames.join(", ")}`);

  // Extract HTML structure — tag names and classes, stripped of content
  const bodyMatch = html.match(/<body[^>]*>([\s\S]*)<\/body>/);
  if (bodyMatch) {
    const structure = bodyMatch[1]
      // Strip SVG internals — keep just the opening <svg> tag
      .replace(/<svg([^>]*)>[\s\S]*?<\/svg>/g, '<svg$1>[SVG artwork]</svg>')
      // Strip style blocks
      .replace(/<style[^>]*>[\s\S]*?<\/style>/g, "")
      // Strip inline text content but keep tags
      .replace(/>([^<]{80,})</g, ">[...]<")
      // Collapse whitespace
      .replace(/\s+/g, " ")
      .trim();
    sections.push(`Structure:\n${structure}`);
  }

  return sections.join("\n");
}
