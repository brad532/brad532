import { NextRequest, NextResponse } from "next/server";
import { AccessToken } from "livekit-server-sdk";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const livekitUrl = process.env.LIVEKIT_URL;
  const apiKey = process.env.LIVEKIT_API_KEY;
  const apiSecret = process.env.LIVEKIT_API_SECRET;
  if (!livekitUrl || !apiKey || !apiSecret) {
    return NextResponse.json({ error: "Live broadcasting is not configured yet." }, { status: 503 });
  }

  let body: { room?: string };
  try { body = await request.json(); }
  catch { return NextResponse.json({ error: "Invalid request body." }, { status: 400 }); }
  const room = typeof body.room === "string" ? body.room.trim() : "";
  if (!/^[a-zA-Z0-9_-]{3,80}$/.test(room)) {
    return NextResponse.json({ error: "A valid room identifier is required." }, { status: 400 });
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: "Sign in to join a live room." }, { status: 401 });
    const { data: profile, error: profileError } = await supabase
      .from("profiles").select("role, display_name, creator_status, is_suspended").eq("id", user.id).single();
    if (profileError || !profile || profile.is_suspended) {
      return NextResponse.json({ error: "Your account cannot join live rooms." }, { status: 403 });
    }
    const canPublish = ["founder", "admin", "moderator"].includes(profile.role)
      || (profile.role === "creator" && profile.creator_status === "approved");
    const token = new AccessToken(apiKey, apiSecret, {
      identity: user.id,
      name: profile.display_name || user.email || "BRADO STREAMS user",
      ttl: "1h"
    });
    token.addGrant({ room, roomJoin: true, canPublish, canSubscribe: true, canPublishData: true });
    return NextResponse.json({ token: await token.toJwt(), serverUrl: livekitUrl, canPublish });
  } catch {
    return NextResponse.json({ error: "Unable to create a live room token. Check your account setup." }, { status: 500 });
  }
}
