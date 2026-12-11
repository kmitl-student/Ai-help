import { LoginButton } from "./login-button";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const { next, error } = await searchParams;
  return (
    <div className="mx-auto mt-16 max-w-sm card space-y-4 text-center">
      <h1 className="text-2xl font-bold">เข้าสู่ระบบ StudyHub</h1>
      <p className="text-sm text-slate-600">ติดตามการบ้าน เดดไลน์ และแชร์งานกับเพื่อนในวิชาเดียวกัน</p>
      {error && <p className="text-sm text-red-600">เข้าสู่ระบบไม่สำเร็จ ลองใหม่อีกครั้ง</p>}
      <LoginButton next={next ?? "/"} />
    </div>
  );
}
