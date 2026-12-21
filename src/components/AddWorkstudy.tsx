import { validateUserInput } from "@/helper/validation";
import type { CreateUserRequest } from "@/lib/functions.types";
import type { Department } from "@/types/department";
import type {
  NewWorkstudyAssignment,
  WorkstudyAssignment,
} from "@/types/Student Affairs/workstudy_assignment";
import type { MutationOptions } from "@/types/types";
import type { NewUser, UpdatedUser, User, UserInput } from "@/types/users";
import { Fragment, useState, type SubmitEvent } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { InfoIcon, UserPlusIcon, UserRoundIcon } from "lucide-react";
import { Button } from "./ui/button";
import { updateFields } from "@/helper/functions";
import { useSettingsContext } from "@/context/SettingsContext";
import LoadingCard from "./loading-card";
import FormSection from "./FormSection";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "./ui/field";
import { Input } from "./ui/input";
import PasswordInput from "./PasswordInput";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import TimeSlots from "./TimeSlots";
import { Spinner } from "./ui/spinner";
import type { Semester } from "@/types/Student Affairs/semesters";
import { SetErrorMessage } from "@/helper/errorhelpers";
import { toast } from "sonner";

type AddWorkstudyProps = {
  SignUp: (
    email: string,
    password: string,
    displayName: string,
    role: CreateUserRequest["role"],
    departmentId: number,
  ) => Promise<{
    user: {
      id: string;
      email: string;
      user_metadata: Record<string, unknown>;
      app_metadata: Record<string, unknown>;
    };
  } | null>;
  AddUser: (
    newUser: NewUser,
    options?: MutationOptions<User, NewUser>,
  ) => Promise<User | null>;
  UpdateUser: (
    userId: User["id"],
    updatedUser: UpdatedUser,
    options?: MutationOptions<
      User,
      { userId: User["id"]; updatedUser: UpdatedUser }
    >,
  ) => Promise<User | null>;
  AddWorkstudyAssignment: (
    newAssignment: NewWorkstudyAssignment,
    options?: MutationOptions<WorkstudyAssignment, NewWorkstudyAssignment>,
  ) => Promise<WorkstudyAssignment | null>;
  Departments: Department[];
  Users: User[];
  Semesters: Semester[];
  handleExport: () => void;
};

export default function AddWorkstudy({
  AddUser,
  UpdateUser,
  Departments,
  SignUp,
  Users,
  AddWorkstudyAssignment,
  Semesters,
  handleExport,
}: AddWorkstudyProps) {
  const { Settings } = useSettingsContext();

  const InitialValue: UserInput = {
    displayname: "",
    email: "",
    password: "",
    department_id: NaN,
    time_slots: [],
    Semester_id: NaN,
    supervisor_id: "",
  };

  const [UserInput, setUserInput] = useState<UserInput>(InitialValue);
  const [LocalError, setLocalError] = useState<string>("");
  const [IsSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [IsToastShown, setIsToastShown] = useState<boolean>(false);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (IsSubmitting) return;
    setIsSubmitting(true);

    const validationmessage = validateUserInput(UserInput);

    if (validationmessage) {
      toast.error(validationmessage);
      setLocalError(validationmessage);
      setIsSubmitting(false);
      return;
    }

    const ExistingWorkstudy = Users.find(
      (user) =>
        user.email.toLowerCase() === UserInput.email.toLowerCase() &&
        user.department_id === UserInput.department_id &&
        user.role === "workstudy",
    );

    if (ExistingWorkstudy) {
      setIsToastShown(true);

      const Department = Departments.find(
        (dept) => dept.id === UserInput.department_id,
      );

      const toastId = toast.warning("Confirm Overwrite?", {
        duration: Infinity,
        description: `A workstudy with the email ${UserInput.email} already exists in the ${Department?.name || "unknown"}. Are you sure you want to overwrite this email?`,
        cancel: (
          <Button variant="outline" onClick={() => toast.dismiss(toastId)}>
            Cancel
          </Button>
        ),
        action: (
          <Button
            className="btn-primary"
            onClick={() => {
              toast.dismiss(toastId);
              setIsToastShown(false);
              OverwriteWorkstudy(ExistingWorkstudy.id);
            }}
          >
            Overwrite
          </Button>
        ),
      });

      return;
    }

    const SignUpData = await SignUp(
      UserInput.email,
      UserInput.password,
      UserInput.displayname,
      "workstudy",
      UserInput.department_id,
    );

    if (!SignUpData?.user) {
      setIsSubmitting(false);
      setLocalError("Failed to create account. Please try again.");
      return;
    }

    const UserId = SignUpData.user.id;

    const newUser: NewUser = {
      id: UserId,
      email: UserInput.email,
      display_name: UserInput.displayname,
      role: "workstudy",
      department_id: UserInput.department_id,
      time_slots: UserInput.time_slots,
      supervisor_id: UserInput.supervisor_id,
    };

    await AddUser(newUser, {
      onSuccess: async (addedUser) => {
        const NewAssignment: NewWorkstudyAssignment = {
          semester_id: UserInput.Semester_id,
          user_id: addedUser.id,
          time_slots: UserInput.time_slots,
          supervisor_id: UserInput.supervisor_id,
        };

        await AddWorkstudyAssignment(NewAssignment, {
          onSuccess: () => {
            setUserInput(InitialValue);
          },
          onError: (error) => {
            setIsSubmitting(false);
            toast.error(SetErrorMessage(error));
          },
        });
      },
      onError: () => {
        setIsSubmitting(false);
        toast.error("Failed to create account. Please try again.");
      },
    });
  }
  async function OverwriteWorkstudy(id: User["id"]) {
    await UpdateUser(
      id,
      {
        display_name: UserInput.displayname,
        email: UserInput.email,
        department_id: UserInput.department_id,
        supervisor_id: UserInput.supervisor_id,
        time_slots: UserInput.time_slots,
      },
      {
        onSettled: (_data, error) => {
          setUserInput(InitialValue);
          if (error)
            toast.error("Failed to overwrite supervisor. Please try again.");
        },
      },
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center gap-4">
            <UserPlusIcon className="size-8 text-primary" />
            <div>
              <CardTitle>Add New User</CardTitle>
              <CardDescription>
                Add a new workstudy account to the Support Center Staff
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
            <LoadingCard message={"Adding workstudy"} className="min-h-auto!" />
          ) : (
            <>
              <FormSection
                icon={<UserRoundIcon />}
                title="Workstudy Account Details"
                disableCollapse={IsSubmitting || IsToastShown}
              >
                <FieldGroup className="grid grid-cols-1 md:grid-cols-2 grid-rows-2">
                  <Field>
                    <FieldLabel>Display Name</FieldLabel>
                    <FieldContent>
                      <Input
                        type="text"
                        value={UserInput.displayname}
                        onChange={(event) =>
                          updateFields(
                            { displayname: event.target.value },
                            setUserInput,
                          )
                        }
                        placeholder="e.g. John Doe"
                        required
                        aria-invalid={LocalError.includes("Display name")}
                        disabled={IsSubmitting || IsToastShown}
                        className="disabled:cursor-not-allowed"
                      />
                      <FieldDescription>
                        Enter the workstudy's display name <br />
                      </FieldDescription>
                      {LocalError.includes("Display name") && (
                        <FieldError> {LocalError}</FieldError>
                      )}
                    </FieldContent>
                  </Field>
                  <Field>
                    <FieldLabel>Email</FieldLabel>
                    <FieldContent>
                      <Input
                        type="email"
                        value={UserInput.email}
                        onChange={(event) =>
                          updateFields(
                            { email: event.target.value },
                            setUserInput,
                          )
                        }
                        placeholder="e.g. john.doe@example.com"
                        required
                        aria-invalid={LocalError.includes("Email")}
                        disabled={IsSubmitting || IsToastShown}
                        className="disabled:cursor-not-allowed"
                      />
                      <FieldDescription>
                        Enter the workstudy's email address
                      </FieldDescription>
                    </FieldContent>
                  </Field>
                  <Field>
                    <FieldLabel>Password</FieldLabel>
                    <FieldContent>
                      <PasswordInput
                        value={UserInput.password}
                        onChange={(event) =>
                          updateFields(
                            { password: event.target.value },
                            setUserInput,
                          )
                        }
                        placeholder="Enter a strong password"
                        required
                        aria-invalid={LocalError.includes("Password")}
                        disabled={IsSubmitting || IsToastShown}
                        className="disabled:cursor-not-allowed"
                      />
                      <FieldDescription>
                        Enter a strong password for the workstudy account
                      </FieldDescription>
                    </FieldContent>
                  </Field>
                  <Field>
                    <FieldLabel>Department</FieldLabel>
                    <FieldContent>
                      <Select
                        value={
                          UserInput.department_id
                            ? String(UserInput.department_id)
                            : undefined
                        }
                        onValueChange={(value) =>
                          updateFields(
                            { department_id: Number(value) },
                            setUserInput,
                          )
                        }
                        disabled={IsSubmitting || IsToastShown}
                      >
                        <SelectTrigger
                          className="w-full disabled:cursor-not-allowed"
                          aria-invalid={LocalError.toLowerCase().includes(
                            "department",
                          )}
                          disabled={IsSubmitting || IsToastShown}
                        >
                          <SelectValue placeholder="Select a department" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectLabel>Departments</SelectLabel>
                            {Departments.map((department) => (
                              <SelectItem
                                key={department.id}
                                value={String(department.id)}
                              >
                                {department.name}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                      <FieldDescription>
                        Enter the workstudy's department.
                      </FieldDescription>
                      {LocalError.toLowerCase().includes("department") && (
                        <FieldError>{LocalError}</FieldError>
                      )}
                    </FieldContent>
                  </Field>
                </FieldGroup>
              </FormSection>
              <FormSection icon={<InfoIcon />} title="Additional Information">
                <FieldGroup className="grid grid-cols-1 md:grid-cols-2 grid-rows-[auto_1fr]">
                  <Field>
                    <FieldLabel>Semester Assignment</FieldLabel>
                    <FieldContent>
                      <Select
                        value={
                          UserInput.Semester_id
                            ? String(UserInput.Semester_id)
                            : ""
                        }
                        disabled={IsSubmitting || IsToastShown}
                        onValueChange={(value) =>
                          updateFields(
                            { Semester_id: Number(value) },
                            setUserInput,
                          )
                        }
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
                            {Semesters.map((semester, index) => (
                              <Fragment key={semester.id}>
                                <SelectItem
                                  value={String(semester.id)}
                                >
                                  {semester.term} {semester.year}
                                </SelectItem>
                                {index < Semesters.length - 1 && (
                                  <SelectSeparator />
                                )}
                              </Fragment>
                            ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                      <FieldDescription>
                        Select the semester to which the workstudy will be
                        assigned.
                      </FieldDescription>
                    </FieldContent>
                  </Field>
                  <Field>
                    <FieldLabel>Time Slots</FieldLabel>
                    <FieldContent>
                      <TimeSlots
                        input={UserInput}
                        updateFields={(fields) =>
                          updateFields(fields, setUserInput)
                        }
                        disabled={IsSubmitting || IsToastShown}
                        aria_invalid={LocalError.toLowerCase().includes(
                          "time slots",
                        )}
                      />
                      <FieldDescription>
                        Select the time slots for the workstudy to be available.{" "}
                        <br />
                        At least one time slot must be selected.
                      </FieldDescription>
                    </FieldContent>
                  </Field>
                  <Field>
                    <FieldLabel>Supervisor</FieldLabel>
                    <FieldContent>
                      <Select
                        value={UserInput.supervisor_id}
                        onValueChange={(value) =>
                          updateFields({ supervisor_id: value }, setUserInput)
                        }
                        disabled={IsSubmitting || IsToastShown}
                        required
                        aria-invalid={LocalError.includes("supervisor")}
                      >
                        <SelectTrigger
                          className="w-full disabled:cursor-not-allowed"
                          aria-invalid={LocalError.includes("supervisor")}
                        >
                          <SelectValue placeholder="Select a supervisor" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectLabel>Supervisors</SelectLabel>
                            {Users.filter((user) => user.role === "admin").map(
                              (user) => (
                                <SelectItem key={user.id} value={user.id}>
                                  {user.display_name} -{" "}
                                  {Departments.find(
                                    (dept) => dept.id === user.department_id,
                                  )?.name || "Unknown Department"}
                                </SelectItem>
                              ),
                            )}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                      <FieldDescription>
                        Select the supervisor for the workstudy.
                      </FieldDescription>
                      {LocalError.includes("supervisor") && (
                        <FieldError>{LocalError}</FieldError>
                      )}
                    </FieldContent>
                  </Field>
                </FieldGroup>
              </FormSection>
            </>
          )}
        </CardContent>
        <CardFooter className="justify-end gap-3">
          <Button
            type="reset"
            variant="outline"
            onClick={() => setUserInput(InitialValue)}
            disabled={IsSubmitting || IsToastShown}
            className="disabled:cursor-not-allowed"
          >
            Clear
          </Button>
          <Button
            type="submit"
            className="btn-primary w-37.5 disabled:cursor-not-allowed"
            disabled={IsSubmitting || IsToastShown}
          >
            {IsSubmitting ? (
              <>
                <Spinner /> Adding WorkStudy
              </>
            ) : (
              "Add WorkStudy"
            )}
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
}
