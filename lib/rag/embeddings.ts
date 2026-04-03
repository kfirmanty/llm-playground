const HF_EMBED_MODEL = process.env.RAG_EMBEDDING_MODEL || "sentence-transformers/all-MiniLM-L6-v2";

async function callHfEmbedding(inputs: string | string[]): Promise<number[][]> {
  const hfToken = process.env.HF_TOKEN;
  if (!hfToken) throw new Error("HF_TOKEN is not set (needed for embeddings)");

  const response = await fetch(
    `https://router.huggingface.co/hf-inference/models/${HF_EMBED_MODEL}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${hfToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ inputs }),
    }
  );

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`HF embedding failed (${response.status}): ${text}`);
  }

  const data = await response.json();

  // HF returns a single vector for single input, array of vectors for batch
  if (typeof inputs === "string") {
    return [data as number[]];
  }
  return data as number[][];
}

export async function embedTexts(texts: string[]): Promise<number[][]> {
  // HF has a limit on batch size; chunk into groups of 32
  const results: number[][] = [];
  for (let i = 0; i < texts.length; i += 32) {
    const batch = texts.slice(i, i + 32);
    const embeddings = await callHfEmbedding(batch);
    results.push(...embeddings);
  }
  return results;
}

export async function embedQuery(query: string): Promise<number[]> {
  const [embedding] = await callHfEmbedding(query);
  return embedding;
}
