"use server";

import { revalidatePath } from "next/cache";
import { getCurrentProfile, createClient } from "@/lib/supabase/server";
import {
  updateProfileSchema,
  type UpdateProfileInput,
} from "@/lib/validations/profile.schema";
import { ROUTES } from "@/lib/constants";
import type { ActionState } from "@/types";

export async function updateProfileAction(
  input: UpdateProfileInput
): Promise<ActionState> {
  const profile = await getCurrentProfile();
  if (!profile) {
    return { status: "error", message: "You need to sign in first." };
  }

  const parsed = updateProfileSchema.safeParse(input);
  if (!parsed.success) {
    return { status: "error", message: "Check the highlighted fields and try again." };
  }

  const data = parsed.data;
  const supabase = await createClient();

  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: data.fullName.trim(),
      department: data.department?.trim() || null,
      faculty_name: data.facultyName?.trim() || null,
      specialization:
        profile.role === "faculty"
          ? data.specialization?.trim() || null
          : profile.specialization,
    })
    .eq("id", profile.id);

  if (error) {
    return { status: "error", message: error.message };
  }

  revalidatePath(ROUTES.PROFILE);
  revalidatePath(ROUTES.DASHBOARD);
  return { status: "success" };
}
