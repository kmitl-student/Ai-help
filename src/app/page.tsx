import Link from "next/link";
import { AssignmentItem } from "@/components/assignment-item";
import { statusMap } from "@/lib/queries";
import { createClient } from "@/lib/supabase/server";
import type { Assignment, Course } from "@/lib/types";

export default async function Dashboard() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: memberships } = await supabase
    .from("course_members")
    .select("course:courses(id, code, name)")
    .eq("user_id", user!.id);
  const courses = (memberships ?? []).map((m) => m.course as unknown as Pick<Course, "id" | "code" | "name">);
  const courseName = new Map(courses.map((c) => [c.id, c.code ? `${c.code} ${c.name}` : c.name]));

  const { data } = courses.length
    ? await supabase
        .from("assignments")
        .select("*")
        .in("course_id", courses.map((c) => c.id))
        .order("due_at", { ascending: true, nullsFirst: false })
    : { data: [] };
  const assignments = (data ?? []) as Assignment[];
  const statuses = await statusMap(supabase, assignments.map((a) => a.id));
  const pending = assignments.filter((a) => statuses.get(a.id) !== "done");
  const done = assignments.filter((a) => statuses.get(a.id) === "done");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">งานที่ต้องทำ</h1>
          <p className="text-sm text-slate-600">
            ค้างอยู่ {pending.length} งาน · ส่งแล้ว {done.length} งาน
          </p>
        </div>
        <form action="/auth/signout" method="post">
          <button className="btn-ghost">ออกจากระบบ</button>
        </form>
      </div>

      {courses.length === 0 ? (
        <div className="card text-center space-y-3">
          <p>ยังไม่มีวิชา เริ่มจากสร้างวิชาแรก หรือขอลิงก์เชิญจากเพื่อน</p>
          <Link href="/courses/new" className="btn">
            สร้างวิชา
          </Link>
        </div>
      ) : pending.length === 0 ? (
        <p className="card text-center text-slate-600">ไม่มีงานค้าง 🎉</p>
      ) : (
        <ul className="space-y-3">
          {pending.map((a) => (
            <AssignmentItem key={a.id} assignment={a} status={statuses.get(a.id) ?? "todo"} courseName={courseName.get(a.course_id)} />
          ))}
        </ul>
      )}

      {done.length > 0 && (
        <details>
          <summary className="cursor-pointer text-sm text-slate-600">งานที่ส่งแล้ว ({done.length})</summary>
          <ul className="mt-3 space-y-3">
            {done.map((a) => (
              <AssignmentItem key={a.id} assignment={a} status="done" courseName={courseName.get(a.course_id)} />
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
