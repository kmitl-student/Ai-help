import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { addAssignment, deleteAssignment } from "@/app/actions";
import { AssignmentItem } from "@/components/assignment-item";
import { statusMap } from "@/lib/queries";
import { createClient } from "@/lib/supabase/server";
import type { Assignment, Course } from "@/lib/types";

export default async function CoursePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: course } = await supabase.from("courses").select("*").eq("id", id).maybeSingle<Course>();
  if (!course) notFound();

  const [{ data: members }, { data: assignmentRows }, { data: invite }] = await Promise.all([
    supabase.from("course_members").select("user_id, role, profile:profiles(name)").eq("course_id", id),
    supabase.from("assignments").select("*").eq("course_id", id).order("due_at", { ascending: true, nullsFirst: false }),
    supabase.from("course_invites").select("code").eq("course_id", id).maybeSingle(),
  ]);
  const assignments = (assignmentRows ?? []) as Assignment[];
  const statuses = await statusMap(supabase, assignments.map((a) => a.id));
  const me = members?.find((m) => m.user_id === user!.id);
  const isOwner = me?.role === "owner";

  const h = await headers();
  const origin = `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-slate-500">{course.code} {course.term && `· ${course.term}`}</p>
        <h1 className="text-2xl font-bold">{course.name}</h1>
        {course.notebooklm_url && (
          <a href={course.notebooklm_url} target="_blank" rel="noreferrer" className="text-sm text-indigo-600 hover:underline">
            เปิด NotebookLM ของวิชา ↗
          </a>
        )}
      </div>

      {invite && (
        <div className="card text-sm">
          <p className="font-medium">ลิงก์เชิญเพื่อน</p>
          <code className="mt-1 block break-all rounded bg-slate-100 p-2">{`${origin}/join/${invite.code}`}</code>
        </div>
      )}

      {me && (
        <details className="card" open={assignments.length === 0}>
          <summary className="cursor-pointer font-medium">+ เพิ่มการบ้าน</summary>
          <form action={addAssignment.bind(null, id)} className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="label" htmlFor="title">ชื่องาน *</label>
              <input id="title" name="title" className="input" required />
            </div>
            <div>
              <label className="label" htmlFor="due_at">กำหนดส่ง</label>
              <input id="due_at" name="due_at" type="datetime-local" className="input" />
            </div>
            <div>
              <label className="label" htmlFor="submit_via">ส่งทาง</label>
              <select id="submit_via" name="submit_via" className="input" defaultValue="">
                <option value="">ไม่ระบุ</option>
                <option value="teams">Microsoft Teams</option>
                <option value="gmail">อีเมล (Gmail)</option>
                <option value="web">เว็บอาจารย์</option>
                <option value="classroom">Google Classroom</option>
                <option value="paper">ส่งกระดาษ</option>
                <option value="other">อื่น ๆ</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="link">ลิงก์งาน / หน้าส่งงาน</label>
              <input id="link" name="link" type="url" className="input" />
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="detail">รายละเอียด</label>
              <textarea id="detail" name="detail" rows={3} className="input" />
            </div>
            <button className="btn sm:col-span-2">บันทึก (เพื่อนในวิชาจะเห็นด้วย)</button>
          </form>
        </details>
      )}

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">การบ้าน ({assignments.length})</h2>
        {assignments.length === 0 && <p className="text-sm text-slate-600">ยังไม่มีการบ้าน</p>}
        <ul className="space-y-3">
          {assignments.map((a) => (
            <AssignmentItem
              key={a.id}
              assignment={a}
              status={statuses.get(a.id) ?? "todo"}
              actions={
                isOwner && (
                  <form action={deleteAssignment.bind(null, id, a.id)}>
                    <button className="btn-ghost text-red-600" aria-label="ลบงาน">ลบ</button>
                  </form>
                )
              }
            />
          ))}
        </ul>
      </section>

      <section>
        <h2 className="mb-2 text-lg font-semibold">สมาชิก ({members?.length ?? 0})</h2>
        <ul className="flex flex-wrap gap-2 text-sm">
          {members?.map((m) => (
            <li key={m.user_id} className="rounded-full bg-white px-3 py-1 border">
              {(m.profile as unknown as { name: string | null } | null)?.name ?? "ไม่ระบุชื่อ"}
              {m.role === "owner" && " (เจ้าของ)"}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
