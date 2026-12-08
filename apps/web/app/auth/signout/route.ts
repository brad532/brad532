import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try { const supabase=await createSupabaseServerClient(); await supabase.auth.signOut(); }
  catch { /* Redirect to login even if the session has expired. */ }
  return NextResponse.redirect(new URL("/login",request.url),303);
}
