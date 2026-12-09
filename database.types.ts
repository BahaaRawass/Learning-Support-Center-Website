export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      Asked_About: {
        Row: {
          course_code: string
          id: number
          student_Id: string
        }
        ComputedFields: never
        Insert: {
          course_code: string
          id?: number
          student_Id: string
        }
        Update: {
          course_code?: string
          id?: number
          student_Id?: string
        }
        Relationships: [
          {
            foreignKeyName: "Asked_About_course_code_fkey"
            columns: ["course_code"]
            isOneToOne: false
            referencedRelation: "Courses"
            referencedColumns: ["Course Code"]
          },
          {
            foreignKeyName: "Asked_About_student_Id_fkey"
            columns: ["student_Id"]
            isOneToOne: false
            referencedRelation: "Students"
            referencedColumns: ["id"]
          },
        ]
      }
      Attendance: {
        Row: {
          assignment_id: number
          checked_in_at: string | null
          id: number
          reviewed_at: string | null
          reviewed_by: string | null
          session_begin: string
          session_end: string
          status: Database["public"]["Enums"]["attendance_status"] | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          assignment_id: number
          checked_in_at?: string | null
          id?: number
          reviewed_at?: string | null
          reviewed_by?: string | null
          session_begin: string
          session_end: string
          status?: Database["public"]["Enums"]["attendance_status"] | null
          user_id: string
        }
        Update: {
          assignment_id?: number
          checked_in_at?: string | null
          id?: number
          reviewed_at?: string | null
          reviewed_by?: string | null
          session_begin?: string
          session_end?: string
          status?: Database["public"]["Enums"]["attendance_status"] | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "Attendance_assignment_id_fkey"
            columns: ["assignment_id"]
            isOneToOne: true
            referencedRelation: "Workstudy Assignments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "Attendance_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "Users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "Attendance_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "Users"
            referencedColumns: ["id"]
          },
        ]
      }
      Bookings: {
        Row: {
          booked_at: string
          courses: string[]
          department_id: number
          email: string
          id: number
          name: string
          rhuId: number
          status: Database["public"]["Enums"]["bookiing_status"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          booked_at?: string
          courses: string[]
          department_id: number
          email: string
          id?: number
          name: string
          rhuId: number
          status?: Database["public"]["Enums"]["bookiing_status"]
          user_id: string
        }
        Update: {
          booked_at?: string
          courses?: string[]
          department_id?: number
          email?: string
          id?: number
          name?: string
          rhuId?: number
          status?: Database["public"]["Enums"]["bookiing_status"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "Bookings_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "Department"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "Bookings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "Users"
            referencedColumns: ["id"]
          },
        ]
      }
      Courses: {
        Row: {
          "Course Code": string
          "Course Title": string
        }
        ComputedFields: never
        Insert: {
          "Course Code": string
          "Course Title": string
        }
        Update: {
          "Course Code"?: string
          "Course Title"?: string
        }
        Relationships: []
      }
      Department: {
        Row: {
          created_at: string
          id: number
          name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: number
          name: string
        }
        Update: {
          created_at?: string
          id?: number
          name?: string
        }
        Relationships: []
      }
      Semesters: {
        Row: {
          end_date: string
          id: number
          start_date: string
          term: Database["public"]["Enums"]["term_type"]
          year: number
        }
        ComputedFields: never
        Insert: {
          end_date: string
          id?: number
          start_date: string
          term: Database["public"]["Enums"]["term_type"]
          year: number
        }
        Update: {
          end_date?: string
          id?: number
          start_date?: string
          term?: Database["public"]["Enums"]["term_type"]
          year?: number
        }
        Relationships: []
      }
      Students: {
        Row: {
          added_at: string
          added_by: string
          department_id: number
          email: string | null
          id: string
          nb_visits: number
          semester_id: number
          studentId: number
          studentName: string
        }
        ComputedFields: never
        Insert: {
          added_at: string
          added_by: string
          department_id: number
          email?: string | null
          id?: string
          nb_visits?: number
          semester_id: number
          studentId: number
          studentName: string
        }
        Update: {
          added_at?: string
          added_by?: string
          department_id?: number
          email?: string | null
          id?: string
          nb_visits?: number
          semester_id?: number
          studentId?: number
          studentName?: string
        }
        Relationships: [
          {
            foreignKeyName: "Students_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "Department"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "Students_semester_id_fkey"
            columns: ["semester_id"]
            isOneToOne: false
            referencedRelation: "Semesters"
            referencedColumns: ["id"]
          },
        ]
      }
      Users: {
        Row: {
          created_at: string
          department_id: number
          display_name: string
          email: string
          id: string
          role: Database["public"]["Enums"]["user_role"]
          supervisor_id: string | null
          time_slots: Database["public"]["CompositeTypes"]["time_slot"][]
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          department_id: number
          display_name: string
          email: string
          id: string
          role?: Database["public"]["Enums"]["user_role"]
          supervisor_id?: string | null
          time_slots: Database["public"]["CompositeTypes"]["time_slot"][]
        }
        Update: {
          created_at?: string
          department_id?: number
          display_name?: string
          email?: string
          id?: string
          role?: Database["public"]["Enums"]["user_role"]
          supervisor_id?: string | null
          time_slots?: Database["public"]["CompositeTypes"]["time_slot"][]
        }
        Relationships: [
          {
            foreignKeyName: "Users_department_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "Department"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_supervisor_id_fkey"
            columns: ["supervisor_id"]
            isOneToOne: false
            referencedRelation: "Users"
            referencedColumns: ["id"]
          },
        ]
      }
      "Workstudy Assignments": {
        Row: {
          created_at: string
          id: number
          semester_id: number
          supervisor_id: string | null
          time_slots: Database["public"]["CompositeTypes"]["time_slot"][] | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: number
          semester_id: number
          supervisor_id?: string | null
          time_slots?:
            | Database["public"]["CompositeTypes"]["time_slot"][]
            | null
          user_id: string
        }
        Update: {
          created_at?: string
          id?: number
          semester_id?: number
          supervisor_id?: string | null
          time_slots?:
            | Database["public"]["CompositeTypes"]["time_slot"][]
            | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "Workstudy Assigments_semester_id_fkey"
            columns: ["semester_id"]
            isOneToOne: false
            referencedRelation: "Semesters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "Workstudy Assigments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "Users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "Workstudy Assignments_supervisor_id_fkey"
            columns: ["supervisor_id"]
            isOneToOne: false
            referencedRelation: "Users"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      increment_student_visits: {
        Args: { student_id_input: number }
        Returns: {
          added_at: string
          added_by: string
          department_id: number
          email: string | null
          id: string
          nb_visits: number
          semester_id: number
          studentId: number
          studentName: string
        }
        SetofOptions: {
          from: "*"
          to: "Students"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_student_affairs: { Args: Record<PropertyKey, never>; Returns: boolean }
      validate_time_slots: {
        Args: { slots: Database["public"]["CompositeTypes"]["time_slot"][] }
        Returns: boolean
      }
    }
    Enums: {
      attendance_status: "CONFIRMED" | "REJECTED" | "WAITING"
      bookiing_status: "ACCEPTED" | "REJECTED" | "WAITING"
      term_type: "Fall" | "Summer" | "Spring"
      user_role: "admin" | "workstudy" | "student_affairs"
      weekday: "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday"
    }
    CompositeTypes: {
      time_slot: {
        weekday: Database["public"]["Enums"]["weekday"] | null
        start_time: string | null
        end_time: string | null
      }
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      attendance_status: ["CONFIRMED", "REJECTED", "WAITING"],
      bookiing_status: ["ACCEPTED", "REJECTED", "WAITING"],
      term_type: ["Fall", "Summer", "Spring"],
      user_role: ["admin", "workstudy", "student_affairs"],
      weekday: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
    },
  },
} as const
