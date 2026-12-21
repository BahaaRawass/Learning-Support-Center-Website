import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate, IsAdmin } from "@/helper/functions";
import { useAuth } from "@/hooks/useAuth";
import { useDepartments } from "@/hooks/useDepartments";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useUsers } from "@/hooks/useUsers";
import type { User } from "@/types/users";
import { FilterIcon, LightbulbIcon, MoreHorizontalIcon } from "lucide-react";
import { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import ErrorCard from "@/components/error-card";
import { titleCase } from "title-case";
import { TimeSlotsMenu } from "@/components/TimeSlotMenu";
import { SetErrorMessage } from "@/helper/errorhelpers";
import { FilterModal } from "@/components/FilterModal";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import NavigateToLogin from "@/components/NavigateToLogin";
import { useSemesters } from "@/hooks/student_affairs/useSemesters";
import AddWorkstudy from "@/components/AddWorkstudy";
import { exportData } from "@/lib/exportUtils";
import { useSettingsContext } from "@/context/SettingsContext";
import useWorkstudyAssignment from "@/hooks/student_affairs/useWorkstudyAssignment";
import SkeletonCard from "@/components/SkeletonCard";
import { toast } from "sonner";

export default function WorkStudy() {
  useDocumentTitle("Manage Workstudy");

  const [IsFilterOpen, setIsFilterOpen] = useState<boolean>(false);

  const [SearchParams, setSearchParams] = useSearchParams();

  const navigate = useNavigate();

  const { Settings } = useSettingsContext();

  const {
    Session,
    Loading: AuthLoading,
    Error: AuthError,
    SignUp,
    DeleteUser,
  } = useAuth();

  const {
    Users,
    UpdateUser,
    Loading: UsersLoading,
    AddUser,
    Error: UsersError,
  } = useUsers(Session?.user);

  const {
    Departments,
    Loading: DepartmentsLoading,
    Error: DepartmentsError,
  } = useDepartments();

  const {
    Semesters,
    Loading: SemestersLoading,
    Error: SemestersError,
  } = useSemesters();

  const {
    WorkstudyAssignments,
    AddWorkstudyAssignment,
    Loading: AssignmentLoading,
    Error: AssignmentError,
  } = useWorkstudyAssignment();

  const IsFilterActive = SearchParams.toString() !== "";

  const filteredUsers = useMemo<User[] | undefined>(
    () =>
      IsFilterActive
        ? Users?.filter((user) => {
            const nameFilter = SearchParams.get("name");
            const emailFilter = SearchParams.get("email");
            const roleFilter = SearchParams.get("role");
            const departmentFilter = SearchParams.get("department_id");
            const dateFilter = SearchParams.get("date");
            // const timeSlotsFilter = SearchParams.get("time_slots");

            const selectedDate = dateFilter ? new Date(dateFilter) : null;
            const createdDate = user.created_at
              ? new Date(user.created_at)
              : null;
            const isDateMatch =
              !selectedDate ||
              !createdDate ||
              (createdDate.getFullYear() === selectedDate.getFullYear() &&
                createdDate.getMonth() === selectedDate.getMonth() &&
                createdDate.getDate() === selectedDate.getDate());

            return (
              (!nameFilter || user.display_name.includes(nameFilter)) &&
              (!emailFilter || user.email?.includes(emailFilter)) &&
              (!roleFilter || user.role === roleFilter) &&
              (!departmentFilter ||
                user.department_id === parseInt(departmentFilter)) &&
              isDateMatch
            );
          })
        : Users,
    [IsFilterActive, Users, SearchParams],
  );

  const loading =
    AuthLoading ||
    DepartmentsLoading ||
    SemestersLoading ||
    AssignmentLoading ||
    UsersLoading;

  const error =
    AuthError ||
    UsersError ||
    DepartmentsError ||
    SemestersError ||
    AssignmentError;

  if (error) {
    return <ErrorCard message={SetErrorMessage(error)} />;
  }

  if (loading) {
    return <SkeletonCard />;
  }

  if (!Session) {
    return <NavigateToLogin />;
  }

  if (!IsAdmin(Session) || Session.user.is_anonymous)
    return (
      <ErrorCard
        message="You do not have permission to view this page."
        actionLabel="Go to Home"
        onAction={() => navigate("/")}
      />
    );

  const data = Users && Departments && Semesters && WorkstudyAssignments;

  if (!data) return <ErrorCard message="Failed to load required data." />;

  async function handleDelete(user: User) {
    const ok = await DeleteUser(user.id);

    if (!ok) {
      toast.error("Failed to remove user. Please try again.");
    }
  }

  function RowActions({
    user,
    menu_item,
  }: {
    user: User;
    menu_item: "context" | "dropdown";
  }) {
    const MenuItemElement =
      menu_item === "context" ? ContextMenuItem : DropdownMenuItem;

    return (
      <MenuItemElement
        variant="destructive"
        className="cursor-pointer text-[16px] text-primary"
        onClick={() => {
          const toastId = toast.warning(`Confirm Deletion`, {
            duration: Infinity,
            description: `Are you sure you want to delete ${user.display_name}?`,
            cancel: (
              <Button onClick={() => toast.dismiss(toastId)} variant="outline">
                Cancel
              </Button>
            ),
            action: (
              <Button
                variant="destructive"
                onClick={() => {
                  toast.dismiss(toastId);
                  handleDelete(user);
                }}
              >
                Delete
              </Button>
            ),
          });
        }}
      >
        Remove
      </MenuItemElement>
    );
  }

  function handleExport() {
    const exportData_formatted = filteredUsers?.map((user) => ({
      Name: user.display_name,
      Email: user.email,
      Role: user.role === "admin" ? "Supervisor" : user.role,
      Department:
        Departments!.find((d) => d.id === user.department_id)?.name || "—",
      "Created At": formatDate(user.created_at),
      "Time Slots": user.time_slots
        .map((slot) => `${slot.weekday}: ${slot.start_time} - ${slot.end_time}`)
        .join(", "),
    }));

    exportData(
      exportData_formatted || [],
      Settings.exportFormat,
      "Workstudy_Accounts_Export",
    );
  }

  return (
    <>
      <AddWorkstudy
        AddUser={AddUser}
        UpdateUser={UpdateUser}
        AddWorkstudyAssignment={AddWorkstudyAssignment}
        Departments={Departments}
        Semesters={Semesters}
        SignUp={SignUp}
        Users={Users}
        handleExport={handleExport}
      />

      <div className="p-5 flex flex-col gap-4">
        <h2 className="text-xl text-(--navy) mb-4 font-serif font-semibold flex ">
          Active WorkStudy Accounts
          <div className="flex gap-2 mt-2 ml-auto font-[georgia]">
            <Button
              className="text-lg btn-primary"
              onClick={() => setIsFilterOpen(true)}
            >
              <FilterIcon className="size-5!" /> Filter Records
            </Button>
          </div>
        </h2>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-center"></TableHead>
              <TableHead className="text-center">Name</TableHead>
              <TableHead className="text-center">Email</TableHead>
              <TableHead className="text-center">Role</TableHead>
              <TableHead className="text-center">Department</TableHead>
              <TableHead className="text-center">Time Slots</TableHead>
              <TableHead className="text-center">Semester Assignment</TableHead>
              <TableHead className="text-center">Supervisor</TableHead>
              <TableHead className="text-center">Added At</TableHead>
              <TableHead className="text-center">Actions</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {filteredUsers && filteredUsers.length > 0 ? (
              filteredUsers
                .filter((user) => user.role === "workstudy")
                .map((user, index) => {
                  console.log("user", user);
                  console.log("workstudy assignments", WorkstudyAssignments);

                  const SemesterId = WorkstudyAssignments.find(
                    (assignment) => assignment.user_id === user.id,
                  )?.semester_id;

                  const Semester = Semesters.find(
                    (semester) => semester.id === SemesterId,
                  );

                  return (
                    <ContextMenu key={user.id}>
                      <ContextMenuTrigger asChild>
                        <TableRow>
                          <TableHead className="text-center">
                            {index + 1}
                          </TableHead>
                          <TableCell className="text-center">
                            {user.display_name}
                          </TableCell>
                          <TableCell className="text-center">
                            {user.email}
                          </TableCell>
                          <TableCell className="text-center">
                            {titleCase(
                              user.role === "admin" ? "Supervisor" : user.role,
                            )}
                          </TableCell>
                          <TableCell className="text-center">
                            {Departments.find(
                              (department) =>
                                department.id === user.department_id,
                            )?.name || "—"}
                          </TableCell>
                          <TableCell className="flex justify-center items-center">
                            <TimeSlotsMenu timeslots={user.time_slots} />
                          </TableCell>
                          <TableCell className="text-center">
                            {Semester
                              ? `${Semester.term} ${Semester.year}`
                              : "—"}
                          </TableCell>
                          <TableCell className="text-center">
                            {Users.find(
                              (users) => users.id === user.supervisor_id,
                            )?.display_name || "—"}
                          </TableCell>
                          <TableCell className="text-center">
                            {formatDate(user.created_at)}
                          </TableCell>
                          <TableCell>
                            <DropdownMenu>
                              <DropdownMenuTrigger
                                asChild
                                className="cursor-pointer"
                              >
                                <Button variant="secondary">
                                  <MoreHorizontalIcon />
                                  <span className="sr-only">Open Menu</span>
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent
                                align="center"
                                className="focus:bg-none w-full"
                              >
                                <RowActions user={user} menu_item="dropdown" />
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      </ContextMenuTrigger>

                      <ContextMenuContent>
                        <RowActions user={user} menu_item="context" />
                      </ContextMenuContent>
                    </ContextMenu>
                  );
                })
            ) : (
              <TableRow>
                <TableCell colSpan={10} className="text-center text-[17px]">
                  No workstudy found. Check your filters or add new student
                  records to see them here.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>

        <div className="flex flex-wrap items-center justify-center gap-2 text-gray-600/50">
          <LightbulbIcon /> Tip: Right click (hold on mobile) or click the
          actions button on a row to view some quick actions.
        </div>
      </div>

      <FilterModal
        mode="user"
        IsOpen={IsFilterOpen}
        setIsOpen={setIsFilterOpen}
        Departments={Departments}
        SearchParams={SearchParams}
        setSearchParams={setSearchParams}
      />
    </>
  );
}
