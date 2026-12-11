export type Course = {
  id: string;
  code: string | null;
  name: string;
  term: string | null;
  owner_id: string;
  visibility: "members" | "public";
  notebooklm_url: string | null;
};

export type AssignmentStatus = "todo" | "doing" | "done";

export type Assignment = {
  id: string;
  course_id: string;
  title: string;
  detail: string | null;
  due_at: string | null;
  link: string | null;
  submit_via: string | null;
  source: string;
};

export const STATUS_LABEL: Record<AssignmentStatus, string> = {
  todo: "ยังไม่ทำ",
  doing: "กำลังทำ",
  done: "ส่งแล้ว",
};
