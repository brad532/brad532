"use client";
import { FormEvent, useState } from "react";
import Link from "next/link";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const [email,setEmail]=useState(""); const [password,setPassword]=useState("");
  const [busy,setBusy]=useState(false); const [message,setMessage]=useState("");
  async function submit(e:FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setMessage("");
    try {
      const supabase=createSupabaseBrowserClient();
      const {error}=await supabase.auth.signInWithPassword({email,password});
      if(error) throw error;
      window.location.href="/dashboard";
    } catch(err) { setMessage(err instanceof Error?err.message:"Unable to sign in."); }
    finally { setBusy(false); }
  }
  return <main className="auth-page"><Link className="brand" href="/"><span className="brand-mark">B</span><span>BRADO <b>STREAMS</b></span></Link><section className="auth-card"><div className="eyebrow">WELCOME BACK</div><h1>Sign in.</h1><p>Pick up where the stream left off.</p><form onSubmit={submit}><label>Email<input type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Password<input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)}/></label><button className="primary" disabled={busy}>{busy?"Signing in…":"Sign in"}</button></form>{message&&<p role="alert" className="form-message">{message}</p>}<p className="auth-switch">New to BRADO STREAMS? <Link href="/signup">Create an account</Link></p></section></main>;
}
