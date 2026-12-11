"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { AssignmentStatus } from "@/lib/types";

const text = (f: FormData, k: string) => {
  const v = f.get(k);
  return typeof v === "string" && v.trim() ? v.trim() : null;
};

export async function createCourse(form: FormData) {
  const supabase = await createClient();
  const name = text(form, "name");
  if (!name) throw new Error("ต้องใส่ชื่อวิชา");
  const { data, error } = await supabase
    .from("courses")
    .insert({
      name,
      code: text(form, "code"),
      term: text(form, "term"),
      visibility: form.get("visibility") === "public" ? "public" : "members",
      notebooklm_url: text(form, "notebooklm_url"),
    })
    .select("id")
    .single();
  if (error) throw new Error(error.message);
  redirect(`/courses/${data.id}`);
}

export async function addAssignment(courseId: string, form: FormData) {
  const supabase = await createClient();
  const title = text(form, "title");
  if (!title) throw new Error("ต้องใส่ชื่องาน");
  const due = text(form, "due_at");
  const { error } = await supabase.from("assignments").insert({
    course_id: courseId,
    title,
    detail: text(form, "detail"),
    link: text(form, "link"),
    submit_via: text(form, "submit_via"),
    // datetime-local has no zone; the app is used in Thailand.
    due_at: due ? new Date(`${due}:00+07:00`).toISOString() : null,
  });
  if (error) throw new Error(error.message);
  revalidatePath(`/courses/${courseId}`);
  revalidatePath("/");
}

export async function deleteAssignment(courseId: string, assignmentId: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("assignments").delete().eq("id", assignmentId);
  if (error) throw new Error(error.message);
  revalidatePath(`/courses/${courseId}`);
  revalidatePath("/");
}

export async function setStatus(assignmentId: string, status: AssignmentStatus) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("ยังไม่ได้เข้าสู่ระบบ");
  const { error } = await supabase
    .from("assignment_status")
    .upsert({ assignment_id: assignmentId, user_id: user.id, status, status_source: "manual", updated_at: new Date().toISOString() });
  if (error) throw new Error(error.message);
  revalidatePath("/", "layout");
}

export async function joinCourse(code: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("join_course", { invite: code });
  if (error) throw new Error("ลิงก์เชิญไม่ถูกต้องหรือหมดอายุ");
  redirect(`/courses/${data}`);
}
