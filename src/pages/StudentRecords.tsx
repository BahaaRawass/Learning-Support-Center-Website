import StudentTable from "@/components/StudentTable";
import { formatDate } from "@/helper/functions";
import { useAuth } from "@/hooks/useAuth";
import { useDepartments } from "@/hooks/useDepartments";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useStudents } from "@/hooks/useStudents";
import { useUsers } from "@/hooks/useUsers";
import { exportData } from "@/lib/exportUtils";
import type { NewStudent, Student, StudentInput } from "@/types/students";
import { useState, type SubmitEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import LoadingCard from "@/components/loading-card";
import ErrorCard from "@/components/error-card";
import { SetErrorMessage } from "@/helper/errorhelpers";
import useAskedAbout from "@/hooks/useAsked_About";
import { validateStudentInput } from "@/helper/validation";
import { Button } from "@/components/ui/button";
import {
  BookOpenIcon,
  CalendarDaysIcon,
  FilterIcon,
  UserPlusIcon,
  UserRoundIcon,
} from "lucide-react";
import { FilterModal } from "@/components/FilterModal";
import NavigateToLogin from "@/components/NavigateToLogin";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import FormSection from "@/components/FormSection";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DateTimePicker } from "@/components/DateTimePicker";
import { Spinner } from "@/components/ui/spinner";

import { useCourses } from "@/hooks/useCourses";
import CoursesComboboxMultiple from "@/components/CoursesComboboxMultiple";
import { useSettingsContext } from "@/context/SettingsContext";
import { useSemesters } from "@/hooks/student_affairs/useSemesters";
import SkeletonCard from "@/components/SkeletonCard";
import { toast } from "sonner";

export default function StudentRecords() {
  useDocumentTitle("Student Records");

  const InitialValue: StudentInput = {
    studentId: NaN,
    studentName: "",
    email: "",
    department_id: NaN,
    askedCourses: [],
    visitDateTime: new Date().toISOString(),
    semester_id: NaN,
  };

  const [StudentInput, setStudentInput] = useState<StudentInput>(InitialValue);
  const [LocalError, setLocalError] = useState<string>("");
  const [IsSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [IsOpen, setIsOpen] = useState<boolean>(false);
  const [IsToastShown, setIsToastShown] = useState<boolean>(false);
  const [SearchParams, setSearchParams] = useSearchParams();

  const { Session, Loading: AuthLoading, Error: AuthError } = useAuth();
  const { Settings } = useSettingsContext();
  const navigate = useNavigate();

  const {
    Students,
    // Loading: StudentsLoading,
    Error: StudentsError,
    IncrementStudentVisits,
    IsUpdating,
    IsDeleting,
    AddStudent,
    UpdateStudent,
    DeleteStudent,
  } = useStudents(Session?.user);

  const {
    AskedAbout,
    syncStudentCourses,
    Error: AskedAboutError,
  } = useAskedAbout();

  const {
    Users,
    Loading: UsersLoading,
    Error: UsersError,
  } = useUsers(Session?.user);

  const {
    Departments,
    Loading: DepartmentsLoading,
    Error: DepartmentsError,
  } = useDepartments();

  const {
    Courses,
    Loading: CoursesLoading,
    Error: CoursesError,
  } = useCourses();

  const {
    Semesters,
    Loading: SemestersLoading,
    Error: SemestersError,
  } = useSemesters();

  const loading =
    AuthLoading ||
    DepartmentsLoading ||
    UsersLoading ||
    CoursesLoading ||
    SemestersLoading;

  const error =
    AuthError ||
    StudentsError ||
    DepartmentsError ||
    UsersError ||
    AskedAboutError ||
    SemestersError ||
    CoursesError;

  if (loading) return <SkeletonCard />;

  if (!Session) return <NavigateToLogin />;

  if (Session.user.is_anonymous)
    return (
      <ErrorCard
        message="You do not have permission to view this page."
        actionLabel="Go to Home"
        onAction={() => navigate("/")}
      />
    );

  if (error) return <ErrorCard message={SetErrorMessage(error)} />;

  const data =
    Students && Users && Departments && AskedAbout && Courses && Semesters;

  if (!data) return <ErrorCard message="Failed to load required data." />;

  const IsFilterActive = SearchParams.toString() !== "";

  const filteredStudents = IsFilterActive
    ? Students.filter((student) => {
        const nameFilter = SearchParams.get("name");
        const emailFilter = SearchParams.get("email");
        const departmentFilter = SearchParams.get("department_id");
        const dateFilter = SearchParams.get("date");
        const askedAboutFilter = SearchParams.get("asked_about");
        const selectedAskedAboutCourses = askedAboutFilter
          ? askedAboutFilter.split(",")
          : [];
        const studentAskedAboutCourses = AskedAbout.filter(
          (course) => course.student_Id === student.id,
        ).map((course) => course.course_code);

        const selectedDate = dateFilter ? new Date(dateFilter) : null;
        const studentDate = student.added_at
          ? new Date(student.added_at)
          : null;
        const isDateMatch =
          !selectedDate ||
          !studentDate ||
          (studentDate.getFullYear() === selectedDate.getFullYear() &&
            studentDate.getMonth() === selectedDate.getMonth() &&
            studentDate.getDate() === selectedDate.getDate());

        return (
          (!nameFilter || student.studentName.includes(nameFilter)) &&
          (!emailFilter || student.email?.includes(emailFilter)) &&
          (!departmentFilter ||
            student.department_id === parseInt(departmentFilter)) &&
          isDateMatch &&
          (selectedAskedAboutCourses.length === 0 ||
            studentAskedAboutCourses.some((course) =>
              selectedAskedAboutCourses.includes(course),
            ))
        );
      })
    : Students;

  async function OverwriteStudent(student: Student) {
    await UpdateStudent(
      student.studentId,
      {
        department_id: StudentInput.department_id,
        email: StudentInput.email,
        studentName: StudentInput.studentName,
        semester_id: StudentInput.semester_id,
        nb_visits: student.nb_visits + 1,
      },
      {
        onSuccess: async (updatedStudent) => {
          await syncStudentCourses(
            updatedStudent.id,
            StudentInput.askedCourses,
          );
          setStudentInput(InitialValue);
        },
        onError: () =>
          toast.error("Failed to overwrite student. Please try again."),
      },
    );
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading || IsSubmitting) return;

    const validationmessage = validateStudentInput(StudentInput);

    if (validationmessage) {
      setLocalError(validationmessage);
      setIsSubmitting(false);
      return;
    }

    const newStudent: NewStudent = {
      studentName: StudentInput.studentName,
      studentId: StudentInput.studentId,
      email: StudentInput.email,
      department_id: StudentInput.department_id,
      added_at: formatDate(StudentInput.visitDateTime),
      added_by: Session!.user.id,
      nb_visits: 1,
      semester_id: StudentInput.semester_id,
    };

    const ExistingStudent = Students?.find(
      (student) => student.studentId === newStudent.studentId,
    );

    if (ExistingStudent) {
      setIsToastShown(true);

      const toastId = toast.warning(`Confirm Overwrite`, {
        duration: Infinity,
        description: `A student with with the id ${ExistingStudent.studentId} already exists.\n Are you sure you want to overwrite ${ExistingStudent.studentName}?`,
        cancel: (
          <Button
            onClick={() => {
              toast.dismiss(toastId);
              setIsToastShown(false);
            }}
            variant="outline"
          >
            Cancel
          </Button>
        ),
        action: (
          <Button
            className="btn-primary"
            onClick={() => {
              toast.dismiss(toastId);
              setIsToastShown(false);
              OverwriteStudent(ExistingStudent);
            }}
          >
            Overwrite
          </Button>
        ),
      });

      return;
    }
    setIsSubmitting(true);

    await AddStudent(newStudent, {
      onSuccess: async (newStudent) => {
        if (StudentInput.askedCourses.length > 0) {
          const coursesSaved = await syncStudentCourses(
            newStudent.id,
            StudentInput.askedCourses,
          );

          if (!coursesSaved) {
            setLocalError(
              "Student added, but failed to save asked-about courses.",
            );
            setIsSubmitting(false);
          }
        }

        setLocalError("");
        setIsSubmitting(false);
        setStudentInput(InitialValue);
      },
    });
  }

  function handleExport() {
    const exportData_formatted = filteredStudents.map((student) => {
      const Semester = Semesters!.find(
        (semester) => semester.id === student.semester_id,
      );

      return {
        "Student ID": student.studentId,
        "Student Name": student.studentName,
        Email: student.email,
        Department:
          Departments!.find((d) => d.id === student.department_id)?.name || "—",
        "Added By":
          Users!.find((u) => u.id === student.added_by)?.display_name || "—",
        "Added At": student.added_at,
        "Courses Asked About": AskedAbout!
          .filter((course) => course.student_Id === student.id)
          .map((course) => course.course_code)
          .join(", "),
        Visits: student.nb_visits,
        Semester: Semester ? `${Semester.term} ${Semester.year}` : "—",
      };
    });

    exportData(exportData_formatted, Settings.exportFormat, "Student Records");
  }

  function UpdateFields(fields: Partial<StudentInput>) {
    setStudentInput((prev) => ({ ...prev, ...fields }));
  }

  return (
    <>
      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center gap-4">
              <UserPlusIcon className="size-8 text-primary" />
              <div>
                <CardTitle>Add New Student</CardTitle>
                <CardDescription>
                  Register a student and record their support center visit.
                </CardDescription>
              </div>
              <Button
                type="button"
                onClick={handleExport}
                className="btn-primary ml-auto"
              >
                Export {Settings.exportFormat === "csv" ? "CSV" : "Excel"}
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {IsSubmitting ? (
              <LoadingCard message="Adding Student" className="min-h-auto!" />
            ) : (
              <>
                <FormSection
                  icon={<UserRoundIcon />}
                  title="Student Information"
                  disableCollapse={IsSubmitting || IsToastShown}
                >
                  <FieldGroup className="grid grid-cols-1 md:grid-cols-2 grid-rows-2">
                    <Field>
                      <FieldLabel>Student Name</FieldLabel>
                      <FieldContent>
                        <Input
                          type="text"
                          value={StudentInput.studentName}
                          onChange={(event) =>
                            UpdateFields({ studentName: event.target.value })
                          }
                          required
                          aria-invalid={LocalError.includes("Student name")}
                          disabled={IsSubmitting || IsToastShown}
                          placeholder="e.g John Doe"
                        />
                        <FieldDescription>
                          Enter the Student's full name <br />
                        </FieldDescription>
                        {LocalError.includes("Student name") && (
                          <FieldError>{LocalError}</FieldError>
                        )}
                      </FieldContent>
                    </Field>
                    <Field>
                      <FieldLabel>Student ID</FieldLabel>
                      <FieldContent>
                        <Input
                          type="number"
                          value={StudentInput.studentId}
                          onChange={(event) =>
                            UpdateFields({
                              studentId: Number(event.target.value),
                            })
                          }
                          required
                          aria-invalid={LocalError.includes("Student ID")}
                          disabled={IsSubmitting || IsToastShown}
                          placeholder="e.g 123456"
                        />
                        <FieldDescription>
                          Enter the Student's RHU ID
                        </FieldDescription>
                        {LocalError.includes("Student ID") && (
                          <FieldError>{LocalError}</FieldError>
                        )}
                      </FieldContent>
                    </Field>
                    <Field>
                      <FieldLabel>Student email</FieldLabel>
                      <FieldContent>
                        <Input
                          type="email"
                          value={StudentInput.email || ""}
                          onChange={(event) =>
                            UpdateFields({ email: event.target.value })
                          }
                          aria-invalid={LocalError.includes("Invalid email")}
                          disabled={IsSubmitting || IsToastShown}
                          placeholder="e.g john.doe@students.rhu.edu.lb"
                        />
                        <FieldDescription>
                          Enter the Student's RHU email address
                        </FieldDescription>
                        {LocalError.includes("Invalid email") && (
                          <FieldError>{LocalError}</FieldError>
                        )}
                      </FieldContent>
                    </Field>
                    <Field>
                      <FieldLabel>Student Department</FieldLabel>
                      <FieldContent>
                        <Select
                          value={
                            StudentInput.department_id
                              ? String(StudentInput.department_id)
                              : undefined
                          }
                          onValueChange={(value) =>
                            UpdateFields({ department_id: Number(value) })
                          }
                          required
                          disabled={IsSubmitting || IsToastShown}
                        >
                          <SelectTrigger
                            className="w-full"
                            aria-invalid={LocalError.toLowerCase().includes(
                              "department",
                            )}
                          >
                            <SelectValue placeholder="Select a department" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectGroup>
                              <SelectLabel>Departments</SelectLabel>
                              {Departments.map((department, index) => (
                                <SelectItem
                                  key={index}
                                  value={String(department.id)}
                                >
                                  {department.name}
                                </SelectItem>
                              ))}
                            </SelectGroup>
                          </SelectContent>
                        </Select>
                        <FieldDescription>
                          Select the Student's department
                        </FieldDescription>
                        {LocalError.toLowerCase().includes("department") && (
                          <FieldError>{LocalError}</FieldError>
                        )}
                      </FieldContent>
                    </Field>
                  </FieldGroup>
                </FormSection>
                <FormSection
                  icon={<CalendarDaysIcon />}
                  title="Visit Details"
                  disableCollapse={IsSubmitting || IsToastShown}
                >
                  <FieldGroup className="grid grid-cols-1 md:grid-cols-2 grid-rows-1">
                    <Field>
                      <FieldLabel>Semester</FieldLabel>
                      <FieldContent>
                        <Select
                          value={
                            StudentInput.semester_id
                              ? String(StudentInput.semester_id)
                              : ""
                          }
                          onValueChange={(value) =>
                            UpdateFields({ semester_id: Number(value) })
                          }
                          disabled={IsSubmitting || IsToastShown}
                          required
                        >
                          <SelectTrigger
                            className="w-full disabled:cursor-not-allowed"
                            aria-invalid={LocalError.toLowerCase().includes(
                              "semester",
                            )}
                            disabled={IsSubmitting || IsToastShown}
                          >
                            <SelectValue placeholder="Select a semester" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectGroup>
                              <SelectLabel>Semesters</SelectLabel>
                              {Semesters.map((semester) => (
                                <SelectItem
                                  key={semester.id}
                                  value={String(semester.id)}
                                >
                                  {`${semester.term} ${semester.year}`}
                                </SelectItem>
                              ))}
                            </SelectGroup>
                          </SelectContent>
                        </Select>
                        <FieldDescription>
                          Select the semester during which the student visited
                          the support center
                        </FieldDescription>
                        {LocalError.toLowerCase().includes("semester") && (
                          <FieldError>{LocalError}</FieldError>
                        )}
                      </FieldContent>
                    </Field>
                    <Field>
                      <FieldLabel>Date And Time</FieldLabel>
                      <FieldContent>
                        <DateTimePicker
                          value={StudentInput.visitDateTime}
                          onChange={(value) =>
                            UpdateFields({ visitDateTime: value })
                          }
                          disabled={IsSubmitting || IsToastShown}
                        />
                        <FieldDescription>
                          Date and Time of the student's visit <br />
                          Defaults to the current date and time
                        </FieldDescription>
                        {LocalError.includes("date and time") && (
                          <FieldError>{LocalError}</FieldError>
                        )}
                      </FieldContent>
                    </Field>
                  </FieldGroup>
                </FormSection>
                <FormSection
                  icon={<BookOpenIcon />}
                  title="Courses Asked About"
                  disableCollapse={IsSubmitting || IsToastShown}
                >
                  <Field>
                    <FieldLabel>Courses Asked About</FieldLabel>
                    <FieldContent>
                      <CoursesComboboxMultiple
                        courses={Courses}
                        value={StudentInput.askedCourses}
                        onValueChange={(value) =>
                          UpdateFields({ askedCourses: value })
                        }
                        disabled={IsSubmitting || IsToastShown}
                        className="disabled:cursor-not-allowed"
                      />
                      <FieldDescription>
                        Select the courses the student asked about during their
                        visit. You can search by course code or title.
                      </FieldDescription>
                    </FieldContent>
                  </Field>
                </FormSection>
              </>
            )}
          </CardContent>
          <CardFooter className="justify-end gap-3">
            <CardAction>
              <Button
                type="reset"
                variant="outline"
                onClick={() => setStudentInput(InitialValue)}
                disabled={IsSubmitting || IsToastShown}
                className="disabled:cursor-not-allowed"
              >
                Clear
              </Button>
            </CardAction>
            <CardAction>
              <Button
                type="submit"
                className="btn-primary w-37.5 disabled:cursor-not-allowed"
                disabled={IsSubmitting || IsToastShown}
              >
                {IsSubmitting ? (
                  <>
                    <Spinner /> Adding Student...
                  </>
                ) : (
                  "Add Student"
                )}
              </Button>
            </CardAction>
          </CardFooter>
        </Card>
      </form>

      <div className="p-5 flex flex-col gap-4">
        <h2 className="text-xl text-(--navy) mb-4 font-serif font-semibold flex ">
          Student Records
          <div className="flex gap-2 mt-2 ml-auto font-[georgia]">
            <Button
              className="text-lg btn-primary disabled:cursor-not-allowed"
              onClick={() => setIsOpen(true)}
              disabled={IsSubmitting || IsToastShown}
            >
              <FilterIcon className="size-5!" /> Filter Records
            </Button>
          </div>
        </h2>

        <StudentTable
          Students={filteredStudents}
          Users={Users}
          Departments={Departments}
          IncrementVisits={IncrementStudentVisits}
          UpdateStudent={UpdateStudent}
          DeleteStudent={DeleteStudent}
          isUpdating={IsUpdating}
          isDeleting={IsDeleting}
          AskedAbout={AskedAbout}
          Semesters={Semesters}
          syncStudentCourses={syncStudentCourses}
        />
      </div>

      <FilterModal
        IsOpen={IsOpen}
        setIsOpen={setIsOpen}
        SearchParams={SearchParams}
        setSearchParams={setSearchParams}
        Departments={Departments}
        mode="student"
      />
    </>
  );
}
