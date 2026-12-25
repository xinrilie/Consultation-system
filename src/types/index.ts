import type { Database } from "./database.types";

export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type Consultation = Database["public"]["Tables"]["consultations"]["Row"];
export type Notification = Database["public"]["Tables"]["notifications"]["Row"];

export type ConsultationWithPeople = Consultation & {
  student: Pick<Profile, "id" | "full_name" | "email" | "student_id" | "department"> | null;
  faculty: Pick<Profile, "id" | "full_name" | "email" | "faculty_id" | "specialization"> | null;
};

export type ActionState<T = void> =
  | { status: "success"; data?: T }
  | { status: "error"; message: string };
