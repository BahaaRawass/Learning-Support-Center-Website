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
import type { Attendance } from "@/types/Student Affairs/attendance";
import type { Semester } from "@/types/Student Affairs/semesters";
import type { WorkstudyAssignment } from "@/types/Student Affairs/workstudy_assignment";
import type { User } from "@/types/users";
import { DownloadIcon } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";

type AffairsAttendanceProps = {
  Semesters: Semester[];
  Users: User[];
  Attendance: Attendance[];
  WorkstudyAssignments: WorkstudyAssignment[];
};

export default function AffairsAttendance({
  Semesters,
  Users,
  Attendance,
  WorkstudyAssignments,
}: AffairsAttendanceProps) {
  const [SearchParams, setSearchParams] = useSearchParams();
  const [AttendanceData, setAttendanceData] = useState<Attendance[]>([]);

  const { Settings } = useSettingsContext();

  const semesterId = useMemo<number | null>(() => {
    const rawId = SearchParams.get("semesterId");
    const parsed = rawId ? parseInt(rawId) : NaN;
    return isNaN(parsed) ? null : parsed;
  }, [SearchParams]);

  useEffect(() => {
    if (semesterId === null) return;

    const assignments = WorkstudyAssignments.filter(
      (assignment) => assignment.semester_id === semesterId,
    );

    const attendanceData = Attendance.filter((attendance) =>
      assignments.some(
        (assignment) => assignment.id === attendance.assignment_id,
      ),
    );

    setAttendanceData(attendanceData);
  }, [semesterId]);

  function getSemester(semesterId: Semester["id"] | null) {
    if (semesterId === null) return "Unknown Semester";
    const Semester = Semesters.find((semester) => semester.id === semesterId);
    if (!Semester) return "Unknown Semester";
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
        : null;

      const formatted_reviewed_at = attendance.reviewed_at
        ? formatDate(attendance.reviewed_at)
        : null;

      return {
        "Workstudy Name": Workstudy?.display_name,
        "Session Start": formatDate(attendance.session_begin),
        "Session End": formatDate(attendance.session_end),
        "Attendance Status": getAttendanceStatus(attendance.status),
        "Checked-in At": formatted_checked_in_at,
        "Reviewed By": ReviewedBy?.display_name,
        "Reviewed At": formatted_reviewed_at,
      };
    }).sort((first, second) => {
      const firstName = first["Workstudy Name"] || "";
      const secondName = second["Workstudy Name"] || "";
      const firstDate = new Date(first["Session Start"]);
      const secondDate = new Date(second["Session Start"]);
      return (
        firstName.localeCompare(secondName) ||
        firstDate.getTime() - secondDate.getTime()
      );
    });

    exportData(
      formatted_data,
      Settings.exportFormat,
      `Attendance_${getSemester(semesterId)}`,
    );
  }

  return (
    <>
      Select the semester below to download the attendance data for that
      semester.
      <Field className="m-5 ml-0!">
        <FieldLabel htmlFor="semester-select">Select Semester</FieldLabel>
        <Select
          value={semesterId === null ? "" : String(semesterId)}
          onValueChange={(value) =>
            setSearchParams((searchparams) => {
              searchparams.set("semesterId", value);
              return searchparams;
            })
          }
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
        {semesterId !== null &&
          `Found ${AttendanceData.length} attendance records for the ${getSemester(semesterId)} semester.`}
        <Button
          className="btn-primary w-fit"
          disabled={AttendanceData.length === 0}
          onClick={DownloadAttendance}
        >
          <DownloadIcon />
          Download Attendance Records (as {Settings.exportFormat})
        </Button>
      </div>
    </>
  );
}
