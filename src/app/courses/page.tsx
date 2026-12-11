import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import type { Course } from "@/lib/types";

export default async function CoursesPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data } = await supabase
    .from("course_members")
    .select("role, course:courses(id, code, name, term, visibility)")
    .eq("user_id", user!.id);
  const rows = (data ?? []) as unknown as { role: string; course: Course }[];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">วิชาของฉัน</h1>
        <Link href="/courses/new" className="btn">
          + สร้างวิชา
        </Link>
      </div>
      {rows.length === 0 && <p className="text-slate-600">ยังไม่มีวิชา</p>}
      <ul className="grid gap-3 sm:grid-cols-2">
        {rows.map(({ role, course }) => (
          <li key={course.id}>
            <Link href={`/courses/${course.id}`} className="card block hover:border-indigo-400">
              <p className="text-xs text-slate-500">{course.code ?? "ไม่มีรหัสวิชา"} {course.term && `· ${course.term}`}</p>
              <p className="font-semibold">{course.name}</p>
              <p className="mt-1 text-xs text-slate-500">
                {role === "owner" ? "เจ้าของวิชา" : "สมาชิก"} · {course.visibility === "public" ? "สาธารณะ" : "เฉพาะสมาชิก"}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
