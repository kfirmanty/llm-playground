import { getPool, migrate } from "./db";
import { embedTexts } from "./embeddings";
import { chunkText } from "./chunker";

export async function ingest(
  tool: string,
  name: string,
  text: string,
  metadata: Record<string, unknown> = {}
): Promise<string> {
  await migrate();
  const pool = getPool();

  // Create collection
  const collResult = await pool.query(
    `INSERT INTO collections (name, tool, metadata) VALUES ($1, $2, $3) RETURNING id`,
    [name, tool, JSON.stringify(metadata)]
  );
  const collectionId = collResult.rows[0].id as string;

  // Chunk text
  const chunks = chunkText(text);
  if (chunks.length === 0) return collectionId;

  // Embed all chunks
  const embeddings = await embedTexts(chunks.map((c) => c.content));

  // Insert chunks with embeddings
  for (let i = 0; i < chunks.length; i++) {
    const vecStr = `[${embeddings[i].join(",")}]`;
    await pool.query(
      `INSERT INTO chunks (collection_id, content, chunk_index, embedding)
       VALUES ($1, $2, $3, $4::vector)`,
      [collectionId, chunks[i].content, chunks[i].index, vecStr]
    );
  }

  return collectionId;
}
