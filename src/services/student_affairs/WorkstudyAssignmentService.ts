import { supabaseClient } from "@/supabase-client";
import type { Semester } from "@/types/Student Affairs/semesters";
import type {
  NewWorkstudyAssignment,
  WorkstudyAssignment,
} from "@/types/Student Affairs/workstudy_assignment";
import type { Data } from "@/types/types";
import type { User } from "@/types/users";

export async function fetchWorkstudyAssignments() {
  const { data, error } = (await supabaseClient
    .from("Workstudy Assignments")
    .select("*")) as Data<WorkstudyAssignment[]>;

  if (error) throw error;

  return data;
}

export async function addWorkstudyAssignment(
  workstudyAssignment: NewWorkstudyAssignment,
) {
  const { data, error } = (await supabaseClient
    .from("Workstudy Assignments")
    .insert(workstudyAssignment)
    .select("*")
    .single()) as Data<WorkstudyAssignment>;

  if (error) throw error;

  return data;
}

export async function deleteWorkstudyAssignment(id: WorkstudyAssignment["id"]) {
  const { error } = await supabaseClient
    .from("Workstudy Assignments")
    .delete()
    .eq("id", id);

  if (error) throw error;
  return true;
}

export async function fetchAssignmentByUserSemester({
  semesterId,
  userId,
}: {
  semesterId: Semester["id"];
  userId: User["id"];
}) {
  const { data, error } = (await supabaseClient
    .from("Workstudy Assignments")
    .select("*")
    .eq("user_id", userId)
    .eq("semester_id", semesterId)
    .single()) as Data<WorkstudyAssignment>;

  if (error) throw error;

  return data;
}

export async function fetchAssignmentsBySemester(semesterId: Semester["id"]) {
  const { data, error } = (await supabaseClient
    .from("Workstudy Assignments")
    .select("*")
    .eq("semester_id", semesterId)) as Data<WorkstudyAssignment[]>;

  if (error) throw error;

  return data;
}
