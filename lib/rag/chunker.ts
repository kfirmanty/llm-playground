export type Chunk = {
  content: string;
  index: number;
};

export function chunkText(
  text: string,
  chunkSize = 500,
  overlap = 100
): Chunk[] {
  const paragraphs = text.split(/\n\n+/).filter((p) => p.trim().length > 0);
  const chunks: Chunk[] = [];
  let buffer = "";
  let chunkIndex = 0;

  for (const para of paragraphs) {
    // If a single paragraph exceeds chunk size, split into sentences
    if (para.length > chunkSize) {
      const sentences = para.split(/(?<=[.!?])\s+/);
      for (const sentence of sentences) {
        if (buffer.length + sentence.length + 1 > chunkSize && buffer.length > 0) {
          chunks.push({ content: buffer.trim(), index: chunkIndex++ });
          // Keep overlap from end of buffer
          buffer = buffer.slice(-overlap) + " " + sentence;
        } else {
          buffer += (buffer ? " " : "") + sentence;
        }
      }
    } else if (buffer.length + para.length + 2 > chunkSize && buffer.length > 0) {
      chunks.push({ content: buffer.trim(), index: chunkIndex++ });
      buffer = buffer.slice(-overlap) + "\n\n" + para;
    } else {
      buffer += (buffer ? "\n\n" : "") + para;
    }
  }

  if (buffer.trim().length > 0) {
    chunks.push({ content: buffer.trim(), index: chunkIndex });
  }

  return chunks;
}
