import { countdown, formatThaiDate, urgency, type Urgency } from "@/lib/deadline";
import type { Assignment, AssignmentStatus } from "@/lib/types";
import { StatusSelect } from "./status-select";

const URGENCY_STYLE: Record<Urgency, string> = {
  overdue: "border-l-red-500",
  today: "border-l-orange-500",
  soon: "border-l-amber-400",
  later: "border-l-emerald-400",
  none: "border-l-slate-300",
};

const SUBMIT_LABEL: Record<string, string> = {
  teams: "Teams",
  gmail: "Gmail",
  web: "เว็บอาจารย์",
  classroom: "Classroom",
  paper: "กระดาษ",
  other: "อื่น ๆ",
};

export function AssignmentItem({
  assignment,
  status,
  courseName,
  actions,
}: {
  assignment: Assignment;
  status: AssignmentStatus;
  courseName?: string;
  actions?: React.ReactNode;
}) {
  const u = status === "done" ? "none" : urgency(assignment.due_at);
  return (
    <li className={`card flex flex-wrap items-start gap-3 border-l-4 ${URGENCY_STYLE[u]} ${status === "done" ? "opacity-60" : ""}`}>
      <div className="min-w-0 flex-1">
        {courseName && <p className="text-xs font-medium text-indigo-600">{courseName}</p>}
        <p className={`font-medium ${status === "done" ? "line-through" : ""}`}>{assignment.title}</p>
        {assignment.detail && <p className="mt-1 whitespace-pre-line text-sm text-slate-600">{assignment.detail}</p>}
        <div className="mt-1 flex flex-wrap gap-x-3 text-xs text-slate-500">
          {assignment.due_at ? (
            <span>
              ส่ง {formatThaiDate(assignment.due_at)}
              {status !== "done" && <> · <b className={u === "overdue" ? "text-red-600" : ""}>{countdown(assignment.due_at)}</b></>}
            </span>
          ) : (
            <span>ไม่มีกำหนดส่ง</span>
          )}
          {assignment.submit_via && <span>ส่งทาง {SUBMIT_LABEL[assignment.submit_via] ?? assignment.submit_via}</span>}
          {assignment.link && (
            <a href={assignment.link} target="_blank" rel="noreferrer" className="text-indigo-600 hover:underline">
              ไปหน้าส่งงาน ↗
            </a>
          )}
        </div>
      </div>
      <StatusSelect assignmentId={assignment.id} status={status} />
      {actions}
    </li>
  );
}
