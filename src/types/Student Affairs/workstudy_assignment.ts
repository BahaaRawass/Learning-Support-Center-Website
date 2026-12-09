import type { DeepNonNullable, Tables } from "../types";

type WorkstudyAssignmentTable = Tables["Workstudy Assignments"];

export type WorkstudyAssignment = DeepNonNullable<WorkstudyAssignmentTable["Row"]>;

export type NewWorkstudyAssignment = WorkstudyAssignmentTable["Insert"];