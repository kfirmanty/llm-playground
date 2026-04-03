import { getPool, migrate } from "./db";
import { embedQuery } from "./embeddings";

export type RetrievedChunk = {
  content: string;
  similarity: number;
};

export async function retrieve(
  query: string,
  tool: string,
  topK = 3
): Promise<RetrievedChunk[]> {
  await migrate();
  const pool = getPool();

  const queryEmbedding = await embedQuery(query);
  const vecStr = `[${queryEmbedding.join(",")}]`;

  const result = await pool.query(
    `SELECT
       c.content,
       1 - (c.embedding <=> $1::vector) AS similarity
     FROM chunks c
     JOIN collections col ON c.collection_id = col.id
     WHERE col.tool = $2
     ORDER BY c.embedding <=> $1::vector
     LIMIT $3`,
    [vecStr, tool, topK]
  );

  return result.rows.map((row) => ({
    content: row.content as string,
    similarity: parseFloat(row.similarity),
  }));
}
