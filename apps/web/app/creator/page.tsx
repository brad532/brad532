import Link from "next/link";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function CreatorPage() {
  let supabase;
  try { supabase=await createSupabaseServerClient(); } catch { redirect("/login"); }
  const {data:{user}}=await supabase.auth.getUser();
  if(!user) redirect("/login");
  const {data:profile}=await supabase.from("profiles").select("role,creator_status").eq("id",user.id).single();
  const approved=["founder","admin","moderator"].includes(profile?.role||"") || (profile?.role==="creator" && profile.creator_status==="approved");
  return <main className="dashboard-page"><header className="topbar"><Link className="brand" href="/"><span className="brand-mark">B</span><span>BRADO <b>STREAMS</b></span></Link><Link href="/dashboard">Dashboard</Link></header><section className="dashboard-content"><div className="eyebrow">CREATOR STUDIO</div><h1>Bring your channel to life.</h1>{approved?<div className="dashboard-panel"><h2>Creator access enabled</h2><p>Your account is approved for publishing. Live room creation and broadcast controls are being connected.</p></div>:<div className="dashboard-panel"><h2>Creator access is not active yet</h2><p>Your current status is <strong>{profile?.creator_status||"not applied"}</strong>. Creator applications and moderation review will be enabled in the next release. Your account cannot publish until an administrator approves it.</p></div>}<Link className="primary" href="/dashboard">Back to dashboard</Link></section></main>;
}
