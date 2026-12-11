import { joinCourse } from "@/app/actions";

export default async function JoinPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  return (
    <form action={joinCourse.bind(null, code)} className="card mx-auto mt-10 max-w-sm space-y-4 text-center">
      <h1 className="text-xl font-bold">เข้าร่วมวิชา</h1>
      <p className="text-sm text-slate-600">เพื่อนเชิญคุณเข้าวิชาใน StudyHub กดปุ่มด้านล่างเพื่อเห็นการบ้านและเดดไลน์ของวิชานี้</p>
      <button className="btn w-full">เข้าร่วม</button>
    </form>
  );
}
