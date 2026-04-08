const HF_EMBED_MODEL = process.env.RAG_EMBEDDING_MODEL || "sentence-transformers/all-MiniLM-L6-v2";

async function callHfEmbedding(texts: string[]): Promise<number[][]> {
  const hfToken = process.env.HF_TOKEN;
  if (!hfToken) throw new Error("HF_TOKEN is not set (needed for embeddings)");

  // Use the feature-extraction endpoint which returns raw embeddings
  const response = await fetch(
    `https://router.huggingface.co/hf-inference/models/${HF_EMBED_MODEL}/pipeline/feature-extraction`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${hfToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ inputs: texts }),
    }
  );

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`HF embedding failed (${response.status}): ${text}`);
  }

  const data = await response.json();

  // Response is an array of token-level embeddings per input.
  // Each input produces shape [num_tokens, 384]. We need to mean-pool to get [384].
  return (data as number[][][]).map((tokenEmbeddings) => {
    const dim = tokenEmbeddings[0].length;
    const mean = new Array(dim).fill(0);
    for (const token of tokenEmbeddings) {
      for (let i = 0; i < dim; i++) {
        mean[i] += token[i];
      }
    }
    for (let i = 0; i < dim; i++) {
      mean[i] /= tokenEmbeddings.length;
    }
    return mean;
  });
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
  const [embedding] = await callHfEmbedding([query]);
  return embedding;
}
