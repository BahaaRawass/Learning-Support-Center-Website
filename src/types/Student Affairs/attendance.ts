import type { Tables } from "../types";

type AttendanceTable = Tables["Attendance"];

export type Attendance = AttendanceTable["Row"];

export type NewAttendance = AttendanceTable["Insert"];

export type UpdateAttendance = AttendanceTable["Update"];

export type AttendanceStatus = Attendance["status"];