import Link from "next/link";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function DashboardPage() {
  let supabase;
  try { supabase=await createSupabaseServerClient(); } catch { redirect("/login"); }
  const {data:{user}}=await supabase.auth.getUser();
  if(!user) redirect("/login");
  const {data:profile}=await supabase.from("profiles").select("display_name,role,creator_status").eq("id",user.id).single();
  const {data:streams}=await supabase.from("streams").select("id,title,status,created_at").eq("creator_id",user.id).order("created_at",{ascending:false}).limit(10);
  return <main className="dashboard-page"><header className="topbar"><Link className="brand" href="/"><span className="brand-mark">B</span><span>BRADO <b>STREAMS</b></span></Link><Link className="ghost" href="/">Back to discover</Link></header><section className="dashboard-content"><div className="eyebrow">YOUR SPACE</div><h1>Welcome, {profile?.display_name||"creator"}.</h1><p>Manage your BRADO STREAMS presence from here.</p><div className="dashboard-grid"><article className="dashboard-panel"><h2>Account</h2><p>{user.email}</p><p>Role: <strong>{profile?.role||"listener"}</strong></p><p>Creator application: <strong>{profile?.creator_status||"not applied"}</strong></p><Link className="primary" href="/creator">Creator studio</Link></article><article className="dashboard-panel"><h2>Your streams</h2>{streams?.length?streams.map(s=><p key={s.id}>{s.title} · {s.status}</p>):<p>No streams created yet.</p>}</article></div><form action="/auth/signout" method="post"><button className="outline" formAction="/auth/signout">Sign out</button></form></section></main>;
}
