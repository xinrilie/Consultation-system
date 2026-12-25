export const APP_NAME = "Consultation System";
export const APP_DESCRIPTION =
  "Schedule and track academic consultations between students and faculty.";

export const ROLES = {
  ADMIN: "admin",
  STUDENT: "student",
  FACULTY: "faculty",
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];

export const CONSULTATION_STATUSES = [
  "pending",
  "approved",
  "rejected",
  "completed",
  "cancelled",
] as const;

export type ConsultationStatus = (typeof CONSULTATION_STATUSES)[number];

export const STATUS_LABELS: Record<ConsultationStatus, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
  completed: "Completed",
  cancelled: "Cancelled",
};

export const ROUTES = {
  HOME: "/",
  LOGIN: "/login",
  REGISTER: "/register",
  AUTH_CALLBACK: "/auth/callback",
  DASHBOARD: "/dashboard",
  CONSULTATIONS: "/consultations",
  NEW_CONSULTATION: "/consultations/new",
  FACULTY: "/faculty",
  STUDENTS: "/students",
  PROFILE: "/profile",
} as const;
