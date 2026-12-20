import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useAuth } from "@/hooks/useAuth";
import ErrorCard from "@/components/error-card";
import LoadingCard from "@/components/loading-card";
import { SetErrorMessage } from "@/helper/errorhelpers";
import NavigateToLogin from "@/components/NavigateToLogin";
import { EventCalendar } from "@/components/event-calendar";
import type { EventClickInfo, EventSourceInput } from "@fullcalendar/react";
import { useUsers } from "@/hooks/useUsers";
import { CreateCalendarEvents } from "@/helper/calendar";
import { useEffect, useMemo, useState } from "react";
import { useDepartments } from "@/hooks/useDepartments";
import { useCourses } from "@/hooks/useCourses";
import CalendarDialog from "@/components/CalendarDialog";
import type { CalendarDialogInfo } from "@/types/booking";
import { useSemesters } from "@/hooks/student_affairs/useSemesters";
import { useSearchParams } from "react-router-dom";
import type { User } from "@/types/users";
import useWorkstudyAssignment from "@/hooks/student_affairs/useWorkstudyAssignment";

export default function Home() {
  useDocumentTitle("Home");

  const [CalendarDialogInfo, setCalendarDialogInfo] =
    useState<CalendarDialogInfo>({ Isopen: false });
  const [SearchParams, setSearchParams] = useSearchParams();
  const [Events, setEvents] = useState<EventSourceInput>([]);

  const semesterId = useMemo<number | null>(() => {
    const rawId = SearchParams.get("semesterId");
    const parsed = rawId ? parseInt(rawId) : NaN;
    return isNaN(parsed) ? null : parsed;
  }, [SearchParams]);

  const {
    Session,
    Loading: AuthLoading,
    Error: AuthError,
    SendEmail,
  } = useAuth();

  const {
    Users,
    Loading: UsersLoading,
    Error: UsersError,
  } = useUsers(Session?.user);

  const {
    Departments,
    Error: DepartmentsError,
    Loading: DepartmentsLoading,
  } = useDepartments();

  const {
    Courses,
    Error: CoursesError,
    Loading: CoursesLoading,
  } = useCourses();

  const {
    Semesters,
    Loading: SemestersLoading,
    Error: SemestersError,
  } = useSemesters();

  const {
    WorkstudyAssignments,
    Loading: AssignmentsLoading,
    Error: AssignmentsError,
  } = useWorkstudyAssignment();

  useEffect(() => {
    if (!semesterId || !Semesters || !Users || !WorkstudyAssignments) return;

    const assignments = WorkstudyAssignments.filter(
      (assignment) => assignment.semester_id === semesterId,
    );

    if (!assignments) return;

    const users: User[] = [];

    for (const assignment of assignments) {
      const user = Users?.find((user) => user.id === assignment.user_id);

      if (!user) continue;

      users.push(user);
    }

    const Semester = Semesters?.find((semester) => semester.id === semesterId);

    if (!Semester) return;

    const semester_start_date = new Date(Semester.start_date)
      .toISOString()
      .split("T")[0];

    const semester_end_date = new Date(Semester.end_date)
      .toISOString()
      .split("T")[0];

    const events = CreateCalendarEvents(
      users,
      semester_start_date,
      semester_end_date,
    );

    setEvents(events);
  }, [semesterId, Semesters, Users, WorkstudyAssignments]);

  useEffect(() => {
    if (semesterId || !Semesters) return;

    const today = new Date();

    const CurrentSemester = Semesters.find((semester) => {
      const startDate = new Date(semester.start_date);
      const endDate = new Date(semester.end_date);

      return today >= startDate && today <= endDate;
    });

    const NextSemester = Semesters.find((semester) => {
      const startDate = new Date(semester.start_date);
      return startDate >= today;
    });

    const DefaultSemester = CurrentSemester || NextSemester || Semesters[0];

    setSearchParams((params) => {
      params.set("semesterId", String(DefaultSemester.id));
      return params;
    });
  }, [semesterId, Semesters]);

  const loading =
    AuthLoading ||
    DepartmentsLoading ||
    CoursesLoading ||
    UsersLoading ||
    AssignmentsLoading ||
    SemestersLoading;
  const error =
    AuthError ||
    DepartmentsError ||
    CoursesError ||
    UsersError ||
    AssignmentsError ||
    SemestersError;
  const data =
    Users && Departments && Courses && Semesters && WorkstudyAssignments;

  if (loading) {
    return (
      <LoadingCard
        message={AuthLoading ? "Checking authentication" : "Loading data"}
      />
    );
  }

  if (!Session) {
    return <NavigateToLogin />;
  }

  if (error) {
    return <ErrorCard message={SetErrorMessage(error)} />;
  }

  if (!data) {
    return <ErrorCard message="Failed to load required data." />;
  }

  function handleEventCLick(info: EventClickInfo) {
    const event = info.event;

    const userId = event.extendedProps.userId;

    if (!event.start) return;

    const date = event.start.toLocaleDateString("en-US", {
      weekday: "long",
      month: "short",
      day: "numeric",
    });

    const startTime = event.start.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });

    const endTime = event.end
      ? event.end.toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
        })
      : "No end time";

    const timeslot = `${date}: ${startTime} - ${endTime}`;

    const user = Users?.find((user) => user.id === userId);

    setCalendarDialogInfo({ Isopen: true, user, timeslot });
  }

  return (
    <>
      <h1 className="page-title">Home</h1>
      <p className="page-desc">
        Overview of support center activity and staff statistics.
      </p>
      <EventCalendar
        availableViews={["dayGridMonth", "timeGridWeek", "listWeek"]}
        events={Events}
        weekends={false}
        eventClick={handleEventCLick}
        Semesters={Semesters}
        SemesterId={semesterId}
        handleSemesterChange={(semesterId) =>
          setSearchParams((searchparams) => {
            searchparams.set("semesterId", semesterId);
            return searchparams;
          })
        }
      />

      <CalendarDialog
        Departments={Departments}
        Isopen={CalendarDialogInfo.Isopen}
        setIsopen={setCalendarDialogInfo}
        user={CalendarDialogInfo.user}
        timeslot={CalendarDialogInfo.timeslot}
        sendEmail={SendEmail}
      />
    </>
  );
}
