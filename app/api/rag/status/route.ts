import { NextResponse } from "next/server";
import { isConnected } from "@/lib/rag";

export async function GET() {
  const available = await isConnected();
  return NextResponse.json({ available });
}
