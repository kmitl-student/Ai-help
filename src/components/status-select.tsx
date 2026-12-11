"use client";
import { useTransition } from "react";
import { setStatus } from "@/app/actions";
import { STATUS_LABEL, type AssignmentStatus } from "@/lib/types";

export function StatusSelect({ assignmentId, status }: { assignmentId: string; status: AssignmentStatus }) {
  const [pending, start] = useTransition();
  return (
    <select
      aria-label="สถานะ"
      className="input w-auto"
      defaultValue={status}
      disabled={pending}
      onChange={(e) => start(() => setStatus(assignmentId, e.target.value as AssignmentStatus))}
    >
      {(Object.keys(STATUS_LABEL) as AssignmentStatus[]).map((s) => (
        <option key={s} value={s}>
          {STATUS_LABEL[s]}
        </option>
      ))}
    </select>
  );
}
