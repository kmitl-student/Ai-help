export type Urgency = "overdue" | "today" | "soon" | "later" | "none";

const HOUR = 60 * 60 * 1000;

/** How urgent a deadline is, relative to `now`. "soon" = within 3 days. */
export function urgency(dueAt: string | Date | null, now: Date = new Date()): Urgency {
  if (!dueAt) return "none";
  const diff = new Date(dueAt).getTime() - now.getTime();
  if (diff < 0) return "overdue";
  if (diff <= 24 * HOUR) return "today";
  if (diff <= 72 * HOUR) return "soon";
  return "later";
}

/** Thai countdown text, e.g. "อีก 2 วัน 5 ชม." or "เลยกำหนด 3 ชม.". */
export function countdown(dueAt: string | Date, now: Date = new Date()): string {
  const diff = new Date(dueAt).getTime() - now.getTime();
  const abs = Math.abs(diff);
  const days = Math.floor(abs / (24 * HOUR));
  const hours = Math.floor((abs % (24 * HOUR)) / HOUR);
  const minutes = Math.floor((abs % HOUR) / (60 * 1000));
  const parts = days > 0 ? [`${days} วัน`, hours > 0 ? `${hours} ชม.` : ""] : hours > 0 ? [`${hours} ชม.`] : [`${minutes} นาที`];
  const text = parts.filter(Boolean).join(" ");
  return diff < 0 ? `เลยกำหนด ${text}` : `อีก ${text}`;
}

/** Whether a reminder for `hoursBefore` should fire in the hour-long window starting at `now`. */
export function shouldRemind(dueAt: string | Date, hoursBefore: number, now: Date = new Date()): boolean {
  const remindAt = new Date(dueAt).getTime() - hoursBefore * HOUR;
  return remindAt >= now.getTime() && remindAt < now.getTime() + HOUR;
}

export function formatThaiDate(d: string | Date): string {
  return new Intl.DateTimeFormat("th-TH", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Bangkok",
  }).format(new Date(d));
}
