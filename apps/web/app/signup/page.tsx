"use client";
import { FormEvent, useState } from "react";
import Link from "next/link";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const [name,setName]=useState(""); const [email,setEmail]=useState(""); const [password,setPassword]=useState("");
  const [busy,setBusy]=useState(false); const [message,setMessage]=useState("");
  async function submit(e:FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setMessage("");
    try {
      const supabase=createSupabaseBrowserClient();
      const {error}=await supabase.auth.signUp({email,password,options:{data:{display_name:name}}});
      if(error) throw error;
      setMessage("Account request received. Check your email to confirm your address, then sign in.");
    } catch(err) { setMessage(err instanceof Error?err.message:"Unable to create account."); }
    finally { setBusy(false); }
  }
  return <main className="auth-page"><Link className="brand" href="/"><span className="brand-mark">B</span><span>BRADO <b>STREAMS</b></span></Link><section className="auth-card"><div className="eyebrow">JOIN THE COMMUNITY</div><h1>Create account.</h1><p>Discover creators and stories from Kenya and beyond.</p><form onSubmit={submit}><label>Display name<input required minLength={2} maxLength={50} value={name} onChange={e=>setName(e.target.value)}/></label><label>Email<input type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Password<input type="password" autoComplete="new-password" minLength={8} required value={password} onChange={e=>setPassword(e.target.value)}/></label><button className="primary" disabled={busy}>{busy?"Creating…":"Create account"}</button></form>{message&&<p role="status" className="form-message">{message}</p>}<p className="auth-switch">Already registered? <Link href="/login">Sign in</Link></p></section></main>;
}
