export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string;
          role: "admin" | "student" | "faculty";
          student_id: string | null;
          faculty_id: string | null;
          department: string | null;
          faculty_name: string | null;
          specialization: string | null;
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name: string;
          role: "admin" | "student" | "faculty";
          student_id?: string | null;
          faculty_id?: string | null;
          department?: string | null;
          faculty_name?: string | null;
          specialization?: string | null;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          full_name?: string;
          role?: "admin" | "student" | "faculty";
          student_id?: string | null;
          faculty_id?: string | null;
          department?: string | null;
          faculty_name?: string | null;
          specialization?: string | null;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      consultations: {
        Row: {
          id: string;
          student_id: string;
          faculty_id: string;
          consultation_date: string;
          start_time: string | null;
          end_time: string | null;
          purpose: string;
          notes: string | null;
          status: "pending" | "approved" | "rejected" | "completed" | "cancelled";
          rejection_reason: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          student_id: string;
          faculty_id: string;
          consultation_date: string;
          start_time?: string | null;
          end_time?: string | null;
          purpose: string;
          notes?: string | null;
          status?: "pending" | "approved" | "rejected" | "completed" | "cancelled";
          rejection_reason?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          student_id?: string;
          faculty_id?: string;
          consultation_date?: string;
          start_time?: string | null;
          end_time?: string | null;
          purpose?: string;
          notes?: string | null;
          status?: "pending" | "approved" | "rejected" | "completed" | "cancelled";
          rejection_reason?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      notifications: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          message: string;
          type:
            | "consultation_created"
            | "consultation_approved"
            | "consultation_rejected"
            | "consultation_cancelled";
          is_read: boolean;
          consultation_id: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          message: string;
          type:
            | "consultation_created"
            | "consultation_approved"
            | "consultation_rejected"
            | "consultation_cancelled";
          is_read?: boolean;
          consultation_id?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          message?: string;
          type?:
            | "consultation_created"
            | "consultation_approved"
            | "consultation_rejected"
            | "consultation_cancelled";
          is_read?: boolean;
          consultation_id?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      get_user_role: {
        Args: { uid: string };
        Returns: string;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
