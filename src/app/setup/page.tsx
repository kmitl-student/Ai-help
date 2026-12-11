export default function SetupPage() {
  return (
    <div className="card space-y-3">
      <h1 className="text-xl font-semibold">ยังไม่ได้ตั้งค่า Supabase</h1>
      <p className="text-sm text-slate-600">
        สร้างไฟล์ <code>.env.local</code> จาก <code>.env.example</code> แล้วใส่ค่า
        <code> NEXT_PUBLIC_SUPABASE_URL</code> และ <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> จากหน้า Project Settings → API
        ของ Supabase จากนั้นรีสตาร์ต <code>npm run dev</code>
      </p>
    </div>
  );
}
