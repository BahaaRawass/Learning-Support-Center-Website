import { supabaseClient } from "@/supabase-client";
import type {
  Attendance,
  NewAttendance,
  UpdateAttendance,
} from "@/types/Student Affairs/attendance";
import type { Data } from "@/types/types";
import type { User } from "@/types/users";

export async function fetchAttendance() {
  const { data, error } = (await supabaseClient
    .from("Attendance")
    .select("*")
    .order("session_begin", { ascending: true })) as Data<Attendance[]>;

  if (error) throw error;

  return data;
}

export async function addBulkAttendance(attendance: NewAttendance[]) {
  const { data, error } = (await supabaseClient
    .from("Attendance")
    .insert(attendance)
    .select("*")
    .order("session_begin", { ascending: true })) as Data<Attendance[]>;

  if (error) throw error;

  return data;
}

export async function fetchAttendanceByAssignmentId(assignmentId: number) {
  const { data, error } = (await supabaseClient
    .from("Attendance")
    .select("*")
    .eq("assignment_id", assignmentId)
    .order("session_begin", { ascending: true })) as Data<Attendance[]>;

  if (error) throw error;

  return data;
}

export default async function updateBulkAttendance({
  updated_attendance,
  attendanceIDs,
  user_id,
}: {
  updated_attendance: UpdateAttendance;
  attendanceIDs: Attendance["id"][];
  user_id: User["id"];
}) {
  const { data, error } = (await supabaseClient
    .from("Attendance")
    .update(updated_attendance)
    .eq("user_id", user_id)
    .in("id", attendanceIDs)
    .select("*")
    .order("session_begin", { ascending: true })) as Data<Attendance[]>;

  if (error) throw error;

  return data;
}

export async function fetchCheckedInAttendanceByAssignmentId(
  assignmentId: number,
) {
  const { data, error } = (await supabaseClient
    .from("Attendance")
    .select("*")
    .eq("assignment_id", assignmentId)
    // .eq("status", "WAITING")
    .order("session_begin", { ascending: true })) as Data<Attendance[]>;

  if (error) throw error;

  return data;
}
