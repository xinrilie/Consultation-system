"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { loginSchema, registerSchema, type LoginInput, type RegisterInput } from "@/lib/validations/auth.schema";
import { ROUTES } from "@/lib/constants";
import type { ActionState } from "@/types";

export async function signInAction(
  input: LoginInput
): Promise<ActionState> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) {
    return { status: "error", message: "Check the highlighted fields and try again." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email.trim().toLowerCase(),
    password: parsed.data.password,
  });

  if (error) {
    return { status: "error", message: "Email or password is incorrect." };
  }

  return { status: "success" };
}

export async function signUpAction(
  input: RegisterInput
): Promise<ActionState<{ emailConfirmationRequired: boolean }>> {
  const parsed = registerSchema.safeParse(input);
  if (!parsed.success) {
    return { status: "error", message: "Check the highlighted fields and try again." };
  }

  const data = parsed.data;
  const supabase = await createClient();

  const { data: result, error } = await supabase.auth.signUp({
    email: data.email.trim().toLowerCase(),
    password: data.password,
    options: {
      emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL ?? ""}${ROUTES.AUTH_CALLBACK}?next=${ROUTES.DASHBOARD}`,
      data: {
        full_name: data.fullName.trim(),
        role: data.role,
        student_id: data.role === "student" ? data.studentId?.trim() : undefined,
        faculty_id: data.role === "faculty" ? data.facultyId?.trim() : undefined,
        department: data.department.trim(),
        faculty_name: data.facultyName.trim(),
        specialization:
          data.role === "faculty" ? data.specialization?.trim() : undefined,
      },
    },
  });

  if (error) {
    return { status: "error", message: error.message };
  }

  // Supabase returns a user with empty identities when the email exists
  // and this project hides that case. Treat it as a duplicate signup.
  if (result.user && result.user.identities?.length === 0) {
    return {
      status: "error",
      message: "An account with this email already exists. Sign in instead.",
    };
  }

  return {
    status: "success",
    data: { emailConfirmationRequired: !result.session },
  };
}

export async function signOutAction(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect(ROUTES.LOGIN);
}
