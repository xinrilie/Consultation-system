"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  updateProfileSchema,
  type UpdateProfileInput,
} from "@/lib/validations/profile.schema";
import { updateProfileAction } from "@/lib/actions/profile.actions";
import { ROLES } from "@/lib/constants";
import type { Profile } from "@/types";

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="text-sm text-destructive">
      {message}
    </p>
  );
}

export function ProfileForm({ profile }: { profile: Profile }) {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<UpdateProfileInput>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      fullName: profile.full_name,
      department: profile.department ?? "",
      facultyName: profile.faculty_name ?? "",
      specialization: profile.specialization ?? "",
    },
  });

  async function onSubmit(values: UpdateProfileInput) {
    setFormError(null);
    const result = await updateProfileAction(values);

    if (result.status === "error") {
      setFormError(result.message);
      return;
    }

    toast.success("Profile updated");
    router.refresh();
  }

  const identityLabel =
    profile.role === ROLES.FACULTY
      ? "Faculty ID (NIP/NIDN)"
      : profile.role === ROLES.STUDENT
        ? "Student ID (NPM)"
        : "Account type";
  const identityValue =
    profile.role === ROLES.FACULTY
      ? (profile.faculty_id ?? "-")
      : profile.role === ROLES.STUDENT
        ? (profile.student_id ?? "-")
        : "Administrator";

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      {formError ? (
        <Alert variant="destructive">
          <AlertDescription>{formError}</AlertDescription>
        </Alert>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" value={profile.email} disabled className="h-11" />
          <p className="text-xs text-muted-foreground">
            Email is managed by your university account and cannot be changed here.
          </p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="identity">{identityLabel}</Label>
          <Input id="identity" value={identityValue} disabled className="h-11" />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="fullName">Full name</Label>
        <Input
          id="fullName"
          autoComplete="name"
          className="h-11"
          aria-invalid={!!errors.fullName}
          {...register("fullName")}
        />
        <FieldError message={errors.fullName?.message} />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="department">Department / study program</Label>
          <Input
            id="department"
            placeholder="e.g. Computer Science"
            className="h-11"
            aria-invalid={!!errors.department}
            {...register("department")}
          />
          <FieldError message={errors.department?.message} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="facultyName">Faculty</Label>
          <Input
            id="facultyName"
            placeholder="e.g. Engineering"
            className="h-11"
            aria-invalid={!!errors.facultyName}
            {...register("facultyName")}
          />
          <FieldError message={errors.facultyName?.message} />
        </div>
      </div>

      {profile.role === ROLES.FACULTY ? (
        <div className="space-y-2">
          <Label htmlFor="specialization">Specialization</Label>
          <Input
            id="specialization"
            placeholder="e.g. Artificial Intelligence"
            className="h-11"
            aria-invalid={!!errors.specialization}
            {...register("specialization")}
          />
          <FieldError message={errors.specialization?.message} />
          <p className="text-xs text-muted-foreground">
            Students see this text when choosing a faculty member for a consultation.
          </p>
        </div>
      ) : null}

      <Button type="submit" className="h-11" disabled={isSubmitting}>
        {isSubmitting ? "Saving..." : "Save changes"}
      </Button>
    </form>
  );
}
