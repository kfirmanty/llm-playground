import { NextRequest, NextResponse } from "next/server";

const HF_MODEL = "black-forest-labs/FLUX.1-schnell";

export async function POST(request: NextRequest) {
  try {
    const { prompt } = await request.json() as { prompt: string };
    if (!prompt) {
      return NextResponse.json({ error: "prompt is required" }, { status: 400 });
    }

    const hfToken = process.env.HF_TOKEN;
    if (!hfToken) {
      return NextResponse.json({ error: "HF_TOKEN is not set" }, { status: 500 });
    }

    // HF Inference Providers text-to-image API
    const response = await fetch(
      `https://router.huggingface.co/hf-inference/models/${HF_MODEL}`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${hfToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          inputs: prompt,
          parameters: {
            width: 1024,
            height: 576,
          },
        }),
      }
    );

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`HF image generation failed (${response.status}): ${text}`);
    }

    // Response is raw image bytes
    const buffer = await response.arrayBuffer();
    const base64 = Buffer.from(buffer).toString("base64");
    const contentType = response.headers.get("content-type") || "image/png";

    return NextResponse.json({
      base64: `data:${contentType};base64,${base64}`,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("Image generation error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
