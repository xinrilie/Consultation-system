"use server";

import { revalidatePath } from "next/cache";
import { createClient, getCurrentProfile } from "@/lib/supabase/server";
import {
  createConsultationSchema,
  reviewConsultationSchema,
  type CreateConsultationInput,
  type ReviewConsultationInput,
} from "@/lib/validations/consultation.schema";
import { ROUTES, ROLES } from "@/lib/constants";
import type { ActionState } from "@/types";

export async function createConsultationAction(
  input: CreateConsultationInput
): Promise<ActionState> {
  const profile = await getCurrentProfile();
  if (!profile || profile.role !== ROLES.STUDENT) {
    return { status: "error", message: "Only students can request a consultation." };
  }

  const parsed = createConsultationSchema.safeParse(input);
  if (!parsed.success) {
    return { status: "error", message: "Check the highlighted fields and try again." };
  }

  const data = parsed.data;
  const supabase = await createClient();

  // Block a second active request to the same faculty member on the same day.
  const { data: existing } = await supabase
    .from("consultations")
    .select("id")
    .eq("student_id", profile.id)
    .eq("faculty_id", data.facultyId)
    .eq("consultation_date", data.consultationDate)
    .in("status", ["pending", "approved"])
    .limit(1);

  if (existing && existing.length > 0) {
    return {
      status: "error",
      message: "You already have an active consultation with this faculty member on that date.",
    };
  }

  const { error } = await supabase.from("consultations").insert({
    student_id: profile.id,
    faculty_id: data.facultyId,
    consultation_date: data.consultationDate,
    start_time: data.startTime || null,
    end_time: data.endTime || null,
    purpose: data.purpose.trim(),
  });

  if (error) {
    return { status: "error", message: error.message };
  }

  revalidatePath(ROUTES.CONSULTATIONS);
  revalidatePath(ROUTES.DASHBOARD);
  return { status: "success" };
}

export async function cancelConsultationAction(
  consultationId: string
): Promise<ActionState> {
  const profile = await getCurrentProfile();
  if (!profile) {
    return { status: "error", message: "You need to sign in first." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("consultations")
    .update({ status: "cancelled" })
    .eq("id", consultationId)
    .eq("student_id", profile.id)
    .eq("status", "pending")
    .select("id");

  if (error) {
    return { status: "error", message: error.message };
  }
  if (!data || data.length === 0) {
    return {
      status: "error",
      message: "This consultation can no longer be cancelled.",
    };
  }

  revalidatePath(ROUTES.CONSULTATIONS);
  revalidatePath(ROUTES.DASHBOARD);
  revalidatePath(`${ROUTES.CONSULTATIONS}/${consultationId}`);
  return { status: "success" };
}

export async function reviewConsultationAction(
  consultationId: string,
  input: ReviewConsultationInput
): Promise<ActionState> {
  const profile = await getCurrentProfile();
  if (!profile || profile.role !== ROLES.FACULTY) {
    return { status: "error", message: "Only faculty can review consultation requests." };
  }

  const parsed = reviewConsultationSchema.safeParse(input);
  if (!parsed.success) {
    return { status: "error", message: "Check the highlighted fields and try again." };
  }

  const data = parsed.data;
  const supabase = await createClient();

  const { data: updated, error } = await supabase
    .from("consultations")
    .update({
      status: data.status,
      rejection_reason:
        data.status === "rejected" ? data.rejectionReason?.trim() : null,
      notes: data.notes?.trim() || null,
    })
    .eq("id", consultationId)
    .eq("faculty_id", profile.id)
    .eq("status", "pending")
    .select("id");

  if (error) {
    return { status: "error", message: error.message };
  }
  if (!updated || updated.length === 0) {
    return {
      status: "error",
      message: "This request was already reviewed or is not assigned to you.",
    };
  }

  revalidatePath(ROUTES.CONSULTATIONS);
  revalidatePath(ROUTES.DASHBOARD);
  revalidatePath(`${ROUTES.CONSULTATIONS}/${consultationId}`);
  return { status: "success" };
}
