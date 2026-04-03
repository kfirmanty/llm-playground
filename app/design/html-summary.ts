/**
 * Compresses a full HTML document into a compact structural summary
 * that preserves enough context for the LLM to iterate on the design
 * while fitting within tight token budgets.
 */
export function summarizeHtml(html: string): string {
  const sections: string[] = [];

  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/);
  if (titleMatch) sections.push(`Title: ${titleMatch[1].trim()}`);

  const rootMatch = html.match(/:root\s*\{([^}]+)\}/);
  if (rootMatch) {
    const vars = rootMatch[1]
      .split(";")
      .map((v) => v.trim())
      .filter(Boolean)
      .join("; ");
    sections.push(`CSS vars: ${vars}`);
  }

  const keyframes = [...html.matchAll(/@keyframes\s+(\w+)/g)].map((m) => m[1]);
  if (keyframes.length) sections.push(`Animations: ${keyframes.join(", ")}`);

  const classNames = [...html.matchAll(/\.([a-zA-Z][\w-]*)\s*[{,]/g)]
    .map((m) => m[1])
    .filter((v, i, a) => a.indexOf(v) === i);
  if (classNames.length) sections.push(`CSS classes: ${classNames.join(", ")}`);

  const bodyMatch = html.match(/<body[^>]*>([\s\S]*)<\/body>/);
  if (bodyMatch) {
    const structure = bodyMatch[1]
      .replace(/<svg([^>]*)>[\s\S]*?<\/svg>/g, "<svg$1>[SVG artwork]</svg>")
      .replace(/<style[^>]*>[\s\S]*?<\/style>/g, "")
      .replace(/>([^<]{80,})</g, ">[...]<")
      .replace(/\s+/g, " ")
      .trim();
    sections.push(`Structure:\n${structure}`);
  }

  return sections.join("\n");
}
