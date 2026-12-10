import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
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
import { generateAttendanceSessions, WEEKDAY_NAMES } from "@/helper/calendar";
import { formatDate } from "@/helper/functions";
import { fetchAttendanceByAssignmentId } from "@/services/student_affairs/AttendanceService";
import { fetchAssignmentByUserSemester } from "@/services/student_affairs/WorkstudyAssignmentService";
import type {
  Attendance,
  NewAttendance,
  UpdateAttendance,
} from "@/types/Student Affairs/attendance";
import type { Semester } from "@/types/Student Affairs/semesters";
import type { WorkstudyAssignment } from "@/types/Student Affairs/workstudy_assignment";
import type { MutationOptions } from "@/types/types";
import type { TimeSlot, User } from "@/types/users";
import { PlusIcon } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";

type WorkstudyAttendanceProps = {
  Semesters: Semester[];
  userId: User["id"];
  Users: User[];
  SendEmail: (
    to: string,
    from: string,
    subject: string,
    message: string,
    replyto?: string | undefined,
    buttontext?: string | undefined,
    buttonAction?: string | undefined,
  ) => Promise<boolean>;
  AddBulkAttendance: (
    attendance: NewAttendance[],
    options?: MutationOptions<Attendance[], NewAttendance[]>,
  ) => Promise<Attendance[] | null>;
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

export default function WorkstudyAttendance({
  userId,
  Semesters,
  Users,
  SendEmail,
  AddBulkAttendance,
  UpdateBulkAttendance,
}: WorkstudyAttendanceProps) {
  const [SearchParams, setSearchParams] = useSearchParams();
  const [AttendanceData, setAttendanceData] = useState<Attendance[]>([]);
  const [WorkstudyAssignment, setWorkstudyAssignment] =
    useState<WorkstudyAssignment | null>(null);
  const [Loading, setLoading] = useState<boolean>(false);
  const [SelectedCheckings, setSelectedCheckings] = useState<
    Attendance["id"][]
  >([]);

  const semesterId = useMemo<number | null>(() => {
    const rawId = SearchParams.get("semesterId");
    const parsed = rawId ? parseInt(rawId) : NaN;
    return isNaN(parsed) ? null : parsed;
  }, [SearchParams]);

  useEffect(() => {
    async function fetchAttendanceData() {
      if (semesterId === null) return;
      setLoading(true);
      const workstudyAssignment = await fetchAssignmentByUserSemester({
        semesterId: semesterId,
        userId,
      });
      setWorkstudyAssignment(workstudyAssignment);

      const AttendanceData = await fetchAttendanceByAssignmentId(
        workstudyAssignment.id,
      );
      setAttendanceData(AttendanceData);
      setLoading(false);
    }
    fetchAttendanceData();
  }, [semesterId, userId]);

  async function handleCreateAttendanceSheet() {
    if (Loading || semesterId === null || !WorkstudyAssignment) return;
    const Semester = Semesters.find((semester) => semester.id === semesterId);

    if (!Semester) return alert("Please select a semester first.");

    setLoading(true);

    const timeslots: TimeSlot[] = WorkstudyAssignment.time_slots;

    const sessions = generateAttendanceSessions(
      Semester.start_date,
      Semester.end_date,
      timeslots,
    );

    const newAttendance: NewAttendance[] = sessions.map((session) => ({
      session_begin: session.session_begin,
      session_end: session.session_end,
      assignment_id: WorkstudyAssignment.id,
      user_id: userId,
    }));

    await AddBulkAttendance(newAttendance, {
      onSuccess: (data) => {
        setAttendanceData(data);
        setLoading(false);
      },
      onError: (error) => {
        setLoading(false);
        alert(`Failed to create attendance sheet: ${error.message}`);
      },
    });
  }

  async function handleAttendSession() {
    if (Loading || SelectedCheckings.length === 0) return;
    setLoading(true);
    await UpdateBulkAttendance(
      { checked_in_at: new Date().toISOString() },
      SelectedCheckings,
      userId,
      {
        onSuccess: async (data) => {
          setAttendanceData((prev) => [...prev, ...data]);
          setSelectedCheckings([]);

          const Supervisor = Users.find(
            (user) => user.id === WorkstudyAssignment!.supervisor_id,
          );

          const Workstudy = Users.find((user) => user.id === userId);
          console.log("Sending email...");

          await SendEmail(
            Supervisor!.email,
            import.meta.env.VITE_RESEND_FROM_EMAIL,
            "Workstudy Attendance Update",
            `The Workstudy ${Workstudy?.display_name} has checked in for some of their sessions. Please review the attendance records.`,
            undefined,
            "Review Attendance",
            `${window.location.origin}/student-affairs/attendance?semesterId=${semesterId}&assignmentId=${WorkstudyAssignment!.id}`,
          );

          console.log("Email sent to supervisor:", Supervisor?.email);
        },
        onSettled: (_data, error) => {
          setLoading(false);
          if (error) alert(`Failed to update attendance: ${error.message}`);
        },
      },
    );
  }

  function getAttendanceStatus(status: Attendance["status"]) {
    switch (status) {
      case "WAITING":
        return "Waiting for approval";
      case "CONFIRMED":
        return "Confirmed";
      case "REJECTED":
        return "Denied";
    }
  }

  function getSemester(semesterId: Semester["id"] | null) {
    if (semesterId === null) return "Unknown Semester";
    const Semester = Semesters.find((semester) => semester.id === semesterId);
    if (!Semester) return "Unknown Semester";
    return `${Semester.term} ${Semester.year}`;
  }

  return (
    <>
      <Field>
        <FieldLabel htmlFor="semester-select">Select Semester</FieldLabel>
        <Select
          value={semesterId === null ? "" : String(semesterId)}
          onValueChange={(value) =>
            setSearchParams((searchparams) => {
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

      {AttendanceData.length === 0 ? (
        <div className="mt-5 flex flex-col gap-5">
          <p>
            No Attendance Sheet has been created for this semester yet. Click
            the button below to create one.
          </p>
          <Button
            className="btn-primary p-5 text-lg"
            onClick={handleCreateAttendanceSheet}
            disabled={Loading || semesterId === null}
            type="button"
          >
            {Loading ? (
              "Creating Attendance Sheet..."
            ) : (
              <>
                <PlusIcon /> Create an Attendance Sheet
              </>
            )}
          </Button>
        </div>
      ) : (
        <div className="mt-5 flex flex-col justify-between gap-2">
          <div className="flex justify-between items-center">
            {semesterId !== null && (
              <p>
                {AttendanceData.length} Attendance Records Found for{" "}
                {getSemester(semesterId)}.
                <br />
                You can view and update your attendance records below.
              </p>
            )}
            <div className="flex justify-center items-center gap-5">
              <Label
                htmlFor="select-all"
                className="text-[16px] cursor-pointer aria-disabled:cursor-not-allowed"
                aria-disabled={
                  Loading ||
                  AttendanceData.length === 0 ||
                  AttendanceData.every(
                    (attendance) => attendance.checked_in_at !== null,
                  )
                }
              >
                Select All
              </Label>
              <Checkbox
                id="select-all"
                className={`${SelectedCheckings.length === AttendanceData.length ? "btn-primary" : ""} cursor-pointer rounded-sm size-6`}
                checked={
                  SelectedCheckings.length ===
                  AttendanceData.filter(
                    (attendance) => attendance.checked_in_at === null,
                  ).length
                }
                onCheckedChange={(checked) =>
                  checked
                    ? setSelectedCheckings(
                        AttendanceData.filter(
                          (attendance) => attendance.checked_in_at === null,
                        ).map((attendance) => attendance.id),
                      )
                    : setSelectedCheckings([])
                }
                disabled={
                  Loading ||
                  AttendanceData.length === 0 ||
                  AttendanceData.every(
                    (attendance) => attendance.checked_in_at !== null,
                  )
                }
              />
              <Button
                className="btn-primary text-[16px] p-5"
                onClick={handleAttendSession}
                disabled={Loading || SelectedCheckings.length === 0}
              >
                {Loading
                  ? "Updating Attendance..."
                  : `Attend ${SelectedCheckings.length} Selected Session(s)`}
              </Button>
            </div>
          </div>
          <FieldGroup className="w-full!">
            {AttendanceData.map((attendance) => {
              const sessionBegin = new Date(attendance.session_begin);
              const DayofWeek = sessionBegin.getDay();
              const NameDay = WEEKDAY_NAMES[DayofWeek];
              return (
                <Field key={attendance.id} className="w-full!">
                  <FieldLabel
                    aria-disabled={attendance.checked_in_at !== null || Loading}
                    className={`rounded-lg ${attendance.checked_in_at ? "cursor-not-allowed" : "cursor-pointer"}`}
                    htmlFor={`attendance-${attendance.id}`}
                  >
                    <Item>
                      <ItemContent>
                        <ItemTitle className="text-[16px]">{NameDay}</ItemTitle>
                        <ItemDescription>
                          {formatDate(attendance.session_begin)} -{" "}
                          {formatDate(attendance.session_end)}
                          <br />
                          Checked in at:{" "}
                          {attendance.checked_in_at
                            ? formatDate(attendance.checked_in_at)
                            : "Not checked in yet"}
                        </ItemDescription>
                      </ItemContent>
                      <ItemActions>
                        <b>{getAttendanceStatus(attendance.status)}</b>
                        <Checkbox
                          className={`${SelectedCheckings.includes(attendance.id) ? "btn-primary" : ""} cursor-pointer rounded-sm size-6`}
                          id={`attendance-${attendance.id}`}
                          disabled={
                            attendance.checked_in_at !== null || Loading
                          }
                          checked={SelectedCheckings.includes(attendance.id)}
                          onCheckedChange={(checked) => {
                            checked
                              ? setSelectedCheckings((prev) => [
                                  ...prev,
                                  attendance.id,
                                ])
                              : setSelectedCheckings((prev) =>
                                  prev.filter((id) => id !== attendance.id),
                                );
                          }}
                        />
                      </ItemActions>
                    </Item>
                  </FieldLabel>
                </Field>
              );
            })}
          </FieldGroup>
        </div>
      )}
    </>
  );
}
