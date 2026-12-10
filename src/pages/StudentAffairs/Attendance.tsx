import ErrorCard from "@/components/error-card";
import LoadingCard from "@/components/loading-card";
import NavigateToLogin from "@/components/NavigateToLogin";
import AffairsAttendance from "@/components/Student Affairs/Attendance/AffairsAttendance";
import SupervisorAttendance from "@/components/Student Affairs/Attendance/SupervisorAttendance";
import WorkstudyAttendance from "@/components/Student Affairs/Attendance/WorkstudyAttendance";
import { SetErrorMessage } from "@/helper/errorhelpers";
import { useAttendance } from "@/hooks/student_affairs/UseAttendance";
import { useSemesters } from "@/hooks/student_affairs/useSemesters";
import { useAuth } from "@/hooks/useAuth";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useUsers } from "@/hooks/useUsers";
import { useNavigate } from "react-router-dom";

export default function Attendance() {
  useDocumentTitle("Workstudy Attendance");

  const { Session, Loading: AuthLoading, Error: AuthError, SendEmail } = useAuth();
  const {
    Semesters,
    Loading: SemesterLoading,
    Error: SemesterError,
  } = useSemesters();
  const {
    Users,
    Loading: UsersLoading,
    Error: UsersError,
  } = useUsers(Session?.user);
  const { AddBulkAttendance, UpdateBulkAttendance } = useAttendance();
  const navigate = useNavigate();

  const loading = AuthLoading || SemesterLoading || UsersLoading;
  const error = AuthError || SemesterError || UsersError;
  const data = Semesters && Users;

  if (loading)
    return (
      <LoadingCard
        message={AuthLoading ? "checking authentication" : "loading data"}
      />
    );

  if (error) return <ErrorCard message={SetErrorMessage(error)} />;

  if (!Session) return <NavigateToLogin />;

  if (Session.user.is_anonymous)
    return (
      <ErrorCard
        message="You do not have permission to view this page."
        actionLabel="Go to Home"
        onAction={() => navigate("/")}
      />
    );

  if (!data) return <ErrorCard message="Failed to load required data" />;

  return (
    <>
      <h1 className="page-title">Workstudy Attendance</h1>
      <p className="page-desc">
        View all your attendance records here. Check the boxes near each
        timeslot to mark your attendance. If you have any questions, please
        contact your supervisor.
      </p>

      {Session.user.app_metadata.role === "workstudy" && (
        <WorkstudyAttendance
          Semesters={Semesters}
          userId={Session.user.id}
          Users={Users}
          SendEmail={SendEmail}
          AddBulkAttendance={AddBulkAttendance}
          UpdateBulkAttendance={UpdateBulkAttendance}

        />
      )}
      {Session.user.app_metadata.role === "admin" && (
        <SupervisorAttendance
          Semesters={Semesters}
          Users={Users}
          Session={Session}
          UpdateBulkAttendance={UpdateBulkAttendance}
          SendEmail={SendEmail}
        />
      )}
      {Session.user.app_metadata.role === "student_affairs" && (
        <AffairsAttendance Semesters={Semesters} Users={Users} />
      )}
    </>
  );
}
