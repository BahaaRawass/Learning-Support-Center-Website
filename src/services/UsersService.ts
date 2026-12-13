import { BuildCustomPostgrestError } from "@/helper/errorhelpers";
import { supabaseClient } from "@/supabase-client";
import type { Data } from "@/types/types";
import type { NewUser, UpdatedUser, User } from "@/types/users";
import type { User as AuthUser } from "@supabase/supabase-js";

export async function fetchUsers(user: AuthUser | undefined) {
  if (!user)
    throw BuildCustomPostgrestError("User is not authenticated", "401");

  const { data, error } = (await supabaseClient
    .from("Users")
    .select("*")
    // .eq("supervisor_id", user.id)
    .order("role")) as Data<User[]>;
  // .eq("department_id", user.user_metadata.department_id)

  if (error) throw error;

  return data;
}

export async function addUser(user: NewUser) {
  const { data, error } = (await supabaseClient
    .from("Users")
    .insert(user)
    .select("*")
    .single()) as Data<User>;

  if (error) throw error;

  return data;
}

export async function removeUser(id: User["id"]) {
  const { error } = await supabaseClient.from("Users").delete().eq("id", id);

  if (error) throw error;

  return true;
}

export async function updateUser({
  userId,
  updatedUser,
}: {
  userId: User["id"];
  updatedUser: UpdatedUser;
}) {
  const { data, error } = (await supabaseClient
    .from("Users")
    .update(updatedUser)
    .eq("id", userId)
    .select("*")
    .single()) as Data<User>;

  if (error) throw error;

  return data;
}

export async function fetchUserById(userId: User["id"]) {
  const { data, error } = (await supabaseClient
    .from("Users")
    .select("*")
    .eq("id", userId)
    .single()) as Data<User>;

  if (error) throw error;

  return data;
}
