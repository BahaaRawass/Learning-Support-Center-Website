import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { WEEKDAY_NAMES } from "@/helper/calendar";
import { formatDate, GetInitials } from "@/helper/functions";
import { fetchCheckedInAttendanceByAssignmentId } from "@/services/student_affairs/AttendanceService";
import { fetchAssignmentsBySemester } from "@/services/student_affairs/WorkstudyAssignmentService";
import type {
  Attendance,
  UpdateAttendance,
} from "@/types/Student Affairs/attendance";
import type { Semester } from "@/types/Student Affairs/semesters";
import type { WorkstudyAssignment } from "@/types/Student Affairs/workstudy_assignment";
import type { MutationOptions } from "@/types/types";
import type { User } from "@/types/users";
import type { Session } from "@supabase/supabase-js";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";

type SupervisorAttendanceProps = {
  Semesters: Semester[];
  Users: User[];
  Session: Session;
  SendEmail: (
    to: string,
    from: string,
    subject: string,
    message: string,
    replyto?: string | undefined,
    buttontext?: string | undefined,
    buttonAction?: string | undefined,
  ) => Promise<boolean>;
  UpdateBulkAttendance: (
    updated_attendance: UpdateAttendance,
    attendanceIDs: Attendance["id"][],
    user_id: User["id"],
    options?: MutationOptions<
      Attendance[],
      {
        attendanceIDs: Attendance["id"][];
        updated_attendance: UpdateAttendance;
      }
    >,
  ) => Promise<Attendance[] | null>;
};

export default function SupervisorAttendance({
  Semesters,
  Users,
  Session,
  SendEmail,
  UpdateBulkAttendance,
}: SupervisorAttendanceProps) {
  const [SearchParams, setSearchParams] = useSearchParams();
  const [WorkstudyAssignments, setWorkstudyAssignments] = useState<
    WorkstudyAssignment[]
  >([]);
  const [Loading, setLoading] = useState<boolean>(false);
  const [AttendanceData, setAttendanceData] = useState<Attendance[]>([]);
  const [SelectedCheckings, setSelectedCheckings] = useState<
    Attendance["id"][]
  >([]);

  const semesterId = useMemo<number | null>(() => {
    const rawId = SearchParams.get("semesterId");
    const parsed = rawId ? parseInt(rawId) : NaN;
    return isNaN(parsed) ? null : parsed;
  }, [SearchParams]);

  const isSearchActive = SearchParams.has("assignmentId");
  const assignmentId = useMemo<number | null>(() => {
    const rawId = SearchParams.get("assignmentId");
    const parsed = rawId ? parseInt(rawId) : NaN;
    return isNaN(parsed) ? null : parsed;
  }, [SearchParams]);

  useEffect(() => {
    async function fetchWorkstudyAssignments() {
      if (semesterId === null) return;
      setLoading(true);
      const workstudyAssignment = await fetchAssignmentsBySemester(semesterId);
      setWorkstudyAssignments(workstudyAssignment);
      setLoading(false);
    }
    fetchWorkstudyAssignments();
  }, [semesterId]);

  useEffect(() => {
    async function fetchAttendanceData() {
      if (assignmentId === null) return;
      setLoading(true);
      const data = await fetchCheckedInAttendanceByAssignmentId(assignmentId);
      setAttendanceData(data);
      setLoading(false);
    }

    fetchAttendanceData();
  }, [assignmentId]);

  async function handleUpdateAttendance(status: Attendance["status"]) {
    if (Loading || SelectedCheckings.length === 0 || status === "WAITING")
      return;
    setLoading(true);

    const Assignment = WorkstudyAssignments.find(
      (assignment) => assignment.id === assignmentId,
    );

    if (!Assignment) return;

    const user = Users.find((user) => user.id === Assignment.user_id);

    if (!user) return;

    const current_date = new Date().toISOString();

    await UpdateBulkAttendance(
      {
        reviewed_at: current_date,
        reviewed_by: Session.user.id,
        status,
      },
      SelectedCheckings,
      user.id,
      {
        onSuccess: async (data) => {
          setAttendanceData((prev) => [...prev, ...data]);
          setSelectedCheckings([]);

          const WorkstudyAssignment = WorkstudyAssignments.find(
            (assignment) => assignment.id === assignmentId,
          );

          const Workstudy = Users.find(
            (user) => user.id === WorkstudyAssignment!.user_id,
          );

          await SendEmail(
            Workstudy!.email,
            import.meta.env.VITE_RESEND_FROM_EMAIL,
            "Attendance Update",
            `Your Supervisor ${Session.user.app_metadata.display_name} has reviewed some attendance records.`,
            undefined,
            "View Attendance Records",
            `${window.location.origin}/student-affairs/attendance?semesterId=${semesterId}`,
          );
        },
        onSettled: (_data, error) => {
          setLoading(false);
          if (error) alert(`Failed to update attendance: ${error.message}`);
        },
      },
    );
  }

  function getSemester(semesterId: Semester["id"] | null) {
    if (semesterId === null) return "Unknown Semester";
    const Semester = Semesters.find((semester) => semester.id === semesterId);
    if (!Semester) return "Unknown Semester";
    return `${Semester.term} ${Semester.year}`;
  }

  function getDisplaynameFromAssignment(
    assignmentId: WorkstudyAssignment["id"],
  ) {
    const assignment = WorkstudyAssignments.find(
      (assignment) => assignment.id === assignmentId,
    );
    if (!assignment) return;

    const user = Users.find((user) => user.id === assignment.user_id);
    if (!user) return;

    return user.display_name;
  }

  return (
    <>
      <Field>
        <FieldLabel htmlFor="semester-select">Select Semester</FieldLabel>
        <Select
          value={semesterId === null ? "" : String(semesterId)}
          onValueChange={(value) =>
            setSearchParams((searchparams) => {
              searchparams.delete("assignmentId");
              searchparams.set("semesterId", value);
              return searchparams;
            })
          }
          disabled={Loading}
        >
          <SelectTrigger id="semester-select">
            <SelectValue placeholder="Select a semester" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectLabel>Semesters</SelectLabel>
              {Semesters.map((semester) => (
                <SelectItem
                  className="cursor-pointer"
                  key={semester.id}
                  value={String(semester.id)}
                >
                  {semester.term} {semester.year}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </Field>

      {WorkstudyAssignments.length === 0 ? (
        <p className="mt-5">
          No workstudy assignments found for {getSemester(semesterId)}.
        </p>
      ) : isSearchActive ? (
        <div className="mt-5">
          {assignmentId !== null && (
            <div className="w-full">
              Viewing attendance records for{" "}
              {getDisplaynameFromAssignment(assignmentId)}'s assignment :
              <Button
                disabled={Loading}
                variant="link"
                onClick={() =>
                  setSearchParams((searchparams) => {
                    searchparams.delete("assignmentId");
                    return searchparams;
                  })
                }
              >
                View All Assignments →
              </Button>
            </div>
          )}

          <div>
            {AttendanceData.length === 0 && assignmentId !== null ? (
              <p className="mt-5">
                No attendance records found for{" "}
                {getDisplaynameFromAssignment(assignmentId)}'s{" "}
                {getSemester(semesterId)} assignment.
              </p>
            ) : (
              <div className="mt-5 flex items-center justify-between">
                {assignmentId !== null && (
                  <p className="text-[16px]">
                    Found {AttendanceData.length} Attendance Records for{" "}
                    {getDisplaynameFromAssignment(assignmentId)}
                  </p>
                )}
                <div className="flex justify-center items-center gap-5">
                  <div className="flex justify-center items-center gap-2">
                    <Label
                      htmlFor="select-all"
                      className="text-[16px] cursor-pointer aria-disabled:cursor-not-allowed"
                      aria-disabled={
                        Loading ||
                        AttendanceData.length === 0 ||
                        AttendanceData.every(
                          (attendance) => attendance.reviewed_by !== null,
                        )
                      }
                    >
                      Select All
                    </Label>
                    <Checkbox
                      id="select-all"
                      disabled={
                        AttendanceData.length === 0 ||
                        Loading ||
                        AttendanceData.every(
                          (attendance) => attendance.reviewed_at !== null,
                        )
                      }
                      checked={
                        SelectedCheckings.length ===
                        AttendanceData.filter(
                          (attendance) =>
                            attendance.checked_in_at !== null &&
                            attendance.reviewed_at === null,
                        ).length
                      }
                      onCheckedChange={(checked) =>
                        checked
                          ? setSelectedCheckings(
                              AttendanceData.filter(
                                (attendance) =>
                                  attendance.reviewed_at === null &&
                                  attendance.checked_in_at !== null,
                              ).map((attendance) => attendance.id),
                            )
                          : setSelectedCheckings([])
                      }
                      className={`${SelectedCheckings.length === AttendanceData.length ? "bg-primary" : ""} cursor-pointer rounded-sm size-6`}
                    />
                  </div>
                  <div className="flex justify-center items-center gap-5">
                    <Button
                      className="btn-primary text-[16px] p-5"
                      disabled={SelectedCheckings.length === 0 || Loading}
                      onClick={async () =>
                        await handleUpdateAttendance("CONFIRMED")
                      }
                    >
                      {Loading
                        ? "Updating attendance..."
                        : `Approve ${SelectedCheckings.length} Selected Session(s)`}
                    </Button>
                    <Button
                      className="text-[16px] p-5"
                      variant="destructive"
                      disabled={SelectedCheckings.length === 0 || Loading}
                      onClick={async () =>
                        await handleUpdateAttendance("REJECTED")
                      }
                    >
                      {Loading
                        ? "Updating attendance..."
                        : `Deny ${SelectedCheckings.length} Selected Session(s)`}
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {AttendanceData.length > 0 && (
              <FieldGroup className="mt-5">
                {AttendanceData.map((attendance) => {
                  const sessionBegin = new Date(attendance.session_begin);
                  const DayofWeek = sessionBegin.getDay();
                  const NameDay = WEEKDAY_NAMES[DayofWeek];
                  return (
                    <Field key={attendance.id} className="w-full!">
                      <FieldLabel
                        className="rounded-lg cursor-pointer aria-disabled:cursor-not-allowed"
                        htmlFor={`attendance-${attendance.id}`}
                        aria-disabled={
                          attendance.status !== "WAITING" ||
                          Loading ||
                          attendance.reviewed_at !== null ||
                          attendance.checked_in_at === null
                        }
                      >
                        <Item className="mb-2">
                          <ItemContent>
                            <ItemTitle>{NameDay}</ItemTitle>
                            <ItemDescription>
                              {formatDate(attendance.session_begin)} -{" "}
                              {formatDate(attendance.session_end)}
                              <br />
                              Checked-in at:{" "}
                              {attendance.checked_in_at
                                ? `Checked in at: ${formatDate(attendance.checked_in_at)}`
                                : "Not checked in yet"}
                            </ItemDescription>
                          </ItemContent>
                          <ItemActions>
                            {attendance.reviewed_at
                              ? `Reviewed at: ${formatDate(attendance.reviewed_at)}`
                              : "Not reviewed yet"}
                            <Checkbox
                              className={`${SelectedCheckings.includes(attendance.id) ? "bg-primary" : ""} cursor-pointer rounded-sm size-6`}
                              id={`attendance-${attendance.id}`}
                              disabled={
                                attendance.status !== "WAITING" ||
                                Loading ||
                                attendance.reviewed_at !== null ||
                                attendance.checked_in_at === null
                              }
                              checked={SelectedCheckings.includes(
                                attendance.id,
                              )}
                              onCheckedChange={(checked) =>
                                checked
                                  ? setSelectedCheckings([
                                      ...SelectedCheckings,
                                      attendance.id,
                                    ])
                                  : setSelectedCheckings(
                                      SelectedCheckings.filter(
                                        (id) => id !== attendance.id,
                                      ),
                                    )
                              }
                            />
                          </ItemActions>
                        </Item>
                      </FieldLabel>
                    </Field>
                  );
                })}
              </FieldGroup>
            )}
          </div>
        </div>
      ) : (
        <div className="mt-5">
          {WorkstudyAssignments.length} workstudy assignments found for{" "}
          {getSemester(semesterId)}. Choose one to below to view the check-in
          attendance records for that assignment.
          <br />
          <div className="mt-5 flex flex-col gap-2">
            {WorkstudyAssignments.map((assignment) => {
              const User = Users.find((user) => user.id === assignment.user_id);
              const displayname = User?.display_name || "";

              return (
                <Item key={assignment.id}>
                  <ItemMedia>
                    <Avatar>
                      <AvatarFallback>
                        {GetInitials(displayname)}
                      </AvatarFallback>
                    </Avatar>
                  </ItemMedia>
                  <ItemContent>
                    <ItemTitle>
                      {Users.find((user) => user.id === assignment.user_id)
                        ?.display_name || "Unknown User"}
                    </ItemTitle>
                    <ItemDescription>
                      {assignment.time_slots.length} time slots.
                    </ItemDescription>
                  </ItemContent>
                  <ItemActions>
                    <Button
                      className="btn-primary"
                      onClick={() => {
                        setSearchParams((searchparams) => {
                          searchparams.set(
                            "assignmentId",
                            String(assignment.id),
                          );
                          return searchparams;
                        });
                      }}
                      disabled={Loading}
                    >
                      View Attendance Records
                    </Button>
                  </ItemActions>
                </Item>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
}
