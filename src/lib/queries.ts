import type { SupabaseClient } from "@supabase/supabase-js";
import type { AssignmentStatus } from "./types";

/** The signed-in user's own status for each assignment id (default "todo"). */
export async function statusMap(supabase: SupabaseClient, ids: string[]) {
  const map = new Map<string, AssignmentStatus>();
  if (ids.length === 0) return map;
  const { data } = await supabase.from("assignment_status").select("assignment_id, status").in("assignment_id", ids);
  for (const row of data ?? []) map.set(row.assignment_id, row.status);
  return map;
}
