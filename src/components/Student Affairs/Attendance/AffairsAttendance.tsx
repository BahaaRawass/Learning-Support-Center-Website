import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useSettingsContext } from "@/context/SettingsContext";
import { formatDate } from "@/helper/functions";
import { exportData } from "@/lib/exportUtils";
import { fetchAttendanceByAssignmentId } from "@/services/student_affairs/AttendanceService";
import { fetchAssignmentsBySemester } from "@/services/student_affairs/WorkstudyAssignmentService";
import type { Attendance } from "@/types/Student Affairs/attendance";
import type { Semester } from "@/types/Student Affairs/semesters";
import type { User } from "@/types/users";
import { DownloadIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

type AffairsAttendanceProps = {
  Semesters: Semester[];
  Users: User[];
};

export default function AffairsAttendance({
  Semesters,
  Users,
}: AffairsAttendanceProps) {
  const [SearchParams, setSearchParams] = useSearchParams();
  const [SemesterId, setSemesterId] = useState<Semester["id"]>(
    SearchParams.get("semesterId")
      ? parseInt(SearchParams.get("semesterId") || "")
      : NaN,
  );
  const [Loading, setLoading] = useState<boolean>(false);
  const [AttendanceData, setAttendanceData] = useState<Attendance[]>([]);

  const { Settings } = useSettingsContext();

  useEffect(() => {
    if (isNaN(SemesterId)) return;

    async function fetchAttendanceData() {
      setLoading(true);

      const assignments = await fetchAssignmentsBySemester(SemesterId);

      const attendanceData: Attendance[] = [];
      for (const assignment of assignments) {
        const attendance = await fetchAttendanceByAssignmentId(assignment.id);

        attendanceData.push(...attendance);
      }

      setAttendanceData(attendanceData);
      setLoading(false);
    }

    fetchAttendanceData();
  }, [SemesterId]);

  function handleOnChange(value: string) {
    const semesterId = parseInt(value);
    setSemesterId(semesterId);
    setSearchParams((searchparams) => {
      searchparams.delete("assignmentId");
      searchparams.set("semesterId", value);
      return searchparams;
    });
  }

  function getSemester(semesterId: Semester["id"]) {
    const Semester = Semesters.find((semester) => semester.id === semesterId);
    if (!Semester) return;
    return `${Semester.term} ${Semester.year}`;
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

  function DownloadAttendance() {
    const formatted_data = AttendanceData.map((attendance) => {
      const Workstudy = Users.find((user) => user.id === attendance.user_id);
      const ReviewedBy = attendance.reviewed_by
        ? Users.find((user) => user.id === attendance.reviewed_by)
        : null;

      const formatted_checked_in_at = attendance.checked_in_at
        ? formatDate(attendance.checked_in_at)
        : "Not checked in";

      const formatted_reviewed_at = attendance.reviewed_at
        ? formatDate(attendance.reviewed_at)
        : "";

      return {
        "Workstudy Name": Workstudy?.display_name,
        "Session Start": formatDate(attendance.session_begin),
        "Session End": formatDate(attendance.session_end),
        "Attendance Status": getAttendanceStatus(attendance.status),
        "Checked-in At": formatted_checked_in_at,
        "Reviewed By": ReviewedBy?.display_name,
        "Reviewed At": formatted_reviewed_at,
      };
    });

    exportData(
      formatted_data,
      Settings.exportFormat,
      `Attendance_${getSemester(SemesterId)}`,
    );
  }

  return (
    <>
      Select the semester below to download the attendance data for that
      semester.
      <Field className="m-5 ml-0!">
        <FieldLabel htmlFor="semester-select">Select Semester</FieldLabel>
        <Select
          value={isNaN(SemesterId) ? "" : String(SemesterId)}
          onValueChange={handleOnChange}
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
      <div className="flex flex-col gap-2">
        Found {AttendanceData.length} attendance records for the{" "}
        {getSemester(SemesterId)} semester.
        <Button
          className="btn-primary w-fit"
          disabled={AttendanceData.length === 0 || Loading}
          onClick={DownloadAttendance}
        >
          <DownloadIcon />
          Download Attendance Records (as {Settings.exportFormat})
        </Button>
      </div>
    </>
  );
}
