import { supabaseClient } from "@/supabase-client";
import type { NewSemester, Semester } from "@/types/Student Affairs/semesters";
import type { Data } from "@/types/types";

export async function fetchSemesters() {
  const { data, error } = (await supabaseClient
    .from("Semesters")
    .select("*")
    .order("year", { ascending: false })
    .order("start_date", { ascending: false })) as Data<Semester[]>;

  if (error) throw error;
  return data;
}

export async function addSemester(semester: NewSemester) {
  const { data, error } = (await supabaseClient
    .from("Semesters")
    .insert(semester)
    .select("*")
    .single()) as Data<Semester>;

  if (error) throw error;
  return data;
}

export async function fetchSemesterById(semesterId: Semester["id"]) {
  const { data, error } = (await supabaseClient
    .from("Semesters")
    .select("*")
    .eq("id", semesterId)
    .single()) as Data<Semester>;
    
  if (error) throw error;

  return data;
}
