import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database.types";
import type { Consultation, ConsultationWithPeople, Profile } from "@/types";

type ConsultationRow = Database["public"]["Tables"]["consultations"]["Row"];

type PersonSummary = Pick<
  Profile,
  "id" | "full_name" | "email" | "student_id" | "faculty_id" | "specialization" | "department"
>;

/**
 * Attaches student and faculty summaries to consultation rows with one
 * extra query for all referenced profiles.
 */
export async function enrichConsultations(
  supabase: SupabaseClient<Database>,
  rows: ConsultationRow[]
): Promise<ConsultationWithPeople[]> {
  if (rows.length === 0) return [];

  const personIds = [
    ...new Set(rows.flatMap((row) => [row.student_id, row.faculty_id])),
  ];

  const { data: people } = await supabase
    .from("profiles")
    .select("id, full_name, email, student_id, faculty_id, specialization, department")
    .in("id", personIds);

  const byId = new Map<string, PersonSummary>(
    (people ?? []).map((person) => [person.id, person])
  );

  return rows.map((row) => ({
    ...row,
    student: byId.get(row.student_id) ?? null,
    faculty: byId.get(row.faculty_id) ?? null,
  }));
}

export type { Consultation };
