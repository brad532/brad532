import { NextResponse } from "next/server";

export async function GET() {
  const configured = {
    supabase: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
    livekit: Boolean(process.env.LIVEKIT_URL && process.env.LIVEKIT_API_KEY && process.env.LIVEKIT_API_SECRET)
  };
  return NextResponse.json({ name: "BRADO STREAMS", status: "ok", configured, timestamp: new Date().toISOString() });
}
