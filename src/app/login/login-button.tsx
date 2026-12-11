"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export function LoginButton({ next }: { next: string }) {
  const [loading, setLoading] = useState(false);
  async function signIn() {
    setLoading(true);
    const supabase = createClient();
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${location.origin}/auth/callback?next=${encodeURIComponent(next)}` },
    });
  }
  return (
    <button className="btn w-full" onClick={signIn} disabled={loading}>
      {loading ? "กำลังไปหน้า Google..." : "เข้าสู่ระบบด้วย Google"}
    </button>
  );
}
