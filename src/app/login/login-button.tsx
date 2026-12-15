"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

// The Google button appears only once the Google provider is set up in Supabase.
const googleEnabled = process.env.NEXT_PUBLIC_GOOGLE_LOGIN === "1";

export function LoginButton({ next }: { next: string }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error" | "google">("idle");
  const [error, setError] = useState("");
  const redirectTo = () => `${location.origin}/auth/callback?next=${encodeURIComponent(next)}`;

  async function sendLink(e: React.FormEvent) {
    e.preventDefault();
    setState("sending");
    const { error } = await createClient().auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: redirectTo() },
    });
    if (error) {
      setError(error.status === 429 ? "ส่งอีเมลบ่อยเกินไป รอสักครู่แล้วลองใหม่" : error.message);
      setState("error");
    } else {
      setState("sent");
    }
  }

  async function google() {
    setState("google");
    await createClient().auth.signInWithOAuth({ provider: "google", options: { redirectTo: redirectTo() } });
  }

  if (state === "sent") {
    return (
      <div className="space-y-2 text-sm">
        <p className="font-medium text-emerald-700">ส่งลิงก์เข้าสู่ระบบไปที่ {email} แล้ว</p>
        <p className="text-slate-600">เปิดอีเมลแล้วกดลิงก์ในเบราว์เซอร์เดียวกับที่เปิดหน้านี้อยู่ (ถ้าไม่เจอ ลองดูในโฟลเดอร์สแปม)</p>
        <button className="btn-ghost" onClick={() => setState("idle")}>
          ใช้อีเมลอื่น
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <form onSubmit={sendLink} className="space-y-2 text-left">
        <label className="label" htmlFor="email">
          อีเมล
        </label>
        <input
          id="email"
          type="email"
          required
          autoComplete="email"
          className="input"
          placeholder="you@kmitl.ac.th"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <button className="btn w-full" disabled={state === "sending"}>
          {state === "sending" ? "กำลังส่ง..." : "ส่งลิงก์เข้าสู่ระบบทางอีเมล"}
        </button>
        {state === "error" && <p className="text-sm text-red-600">{error}</p>}
      </form>
      {googleEnabled && (
        <>
          <p className="text-xs text-slate-400">หรือ</p>
          <button className="btn-ghost w-full" onClick={google} disabled={state === "google"}>
            {state === "google" ? "กำลังไปหน้า Google..." : "เข้าสู่ระบบด้วย Google"}
          </button>
        </>
      )}
    </div>
  );
}
