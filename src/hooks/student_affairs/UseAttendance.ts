import updateBulkAttendance, {
  addBulkAttendance,
  fetchAttendance,
} from "@/services/student_affairs/AttendanceService";
import type {
  Attendance,
  NewAttendance,
  UpdateAttendance,
} from "@/types/Student Affairs/attendance";
import type { MutationOptions } from "@/types/types";
import type { User } from "@/types/users";
import type { PostgrestError } from "@supabase/supabase-js";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

export function useAttendance() {
  const queryClient = useQueryClient();

  const [Loading, setLoading] = useState<boolean>(false);
  const [Error, setError] = useState<PostgrestError | null>(null);

  function resetStates() {
    setLoading(false);
    setError(null);
  }

  const {
    data: Attendance,
    isLoading,
    error: QueryError,
  } = useQuery<Attendance[], PostgrestError>({
    queryKey: ["attendance"],
    queryFn: fetchAttendance,
  });

  const AddBulkMutation = useMutation<
    Attendance[],
    PostgrestError,
    NewAttendance[]
  >({
    mutationFn: addBulkAttendance,
    onMutate: () => setLoading(true),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["attendance"] }),
    onSettled: (_data, error) => {
      setLoading(false);
      if (error) setError(error);
    },
  });

  const UpdateBulkAttendanceMutation = useMutation<
    Attendance[],
    PostgrestError,
    {
      attendanceIDs: Attendance["id"][];
      updated_attendance: UpdateAttendance;
      user_id: User["id"];
    }
  >({
    mutationFn: updateBulkAttendance,
    onMutate: () => setLoading(true),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["attendance"] }),
    onSettled: (_data, error) => {
      setLoading(false);
      if (error) setError(error);
    },
  });

  async function AddBulkAttendance(
    attendance: NewAttendance[],
    options?: MutationOptions<Attendance[], NewAttendance[]>,
  ) {
    const { data, isSuccess, mutateAsync } = AddBulkMutation;
    resetStates();

    await mutateAsync(attendance, options);

    return isSuccess ? data : null;
  }

  async function UpdateBulkAttendance(
    updated_attendance: UpdateAttendance,
    attendanceIDs: Attendance["id"][],
    user_id: User["id"],
    options?: MutationOptions<
      Attendance[],
      {
        attendanceIDs: Attendance["id"][];
        updated_attendance: UpdateAttendance;
        user_id: User["id"];
      }
    >,
  ) {
    const { data, isSuccess, mutateAsync } = UpdateBulkAttendanceMutation;
    resetStates();

    await mutateAsync({ updated_attendance, attendanceIDs, user_id }, options);

    return isSuccess ? data : null;
  }

  return {
    Attendance,
    Loading: isLoading || Loading,
    Error: QueryError || Error,
    AddBulkAttendance,
    UpdateBulkAttendance,
  };
}
