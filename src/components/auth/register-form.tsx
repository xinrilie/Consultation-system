"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { registerSchema, type RegisterInput } from "@/lib/validations/auth.schema";
import { signUpAction } from "@/lib/actions/auth.actions";
import { ROUTES } from "@/lib/constants";

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="text-sm text-destructive">
      {message}
    </p>
  );
}

const inputClass = "h-11";

export function RegisterForm() {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmationSent, setConfirmationSent] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
      role: "student",
      studentId: "",
      facultyId: "",
      department: "",
      facultyName: "",
      specialization: "",
    },
  });

  const role = useWatch({ control, name: "role" });

  async function onSubmit(values: RegisterInput) {
    setFormError(null);
    const result = await signUpAction(values);

    if (result.status === "error") {
      setFormError(result.message);
      return;
    }

    if (result.data?.emailConfirmationRequired) {
      setConfirmationSent(true);
      return;
    }

    toast.success("Account created");
    router.push(ROUTES.DASHBOARD);
    router.refresh();
  }

  if (confirmationSent) {
    return (
      <div className="space-y-4">
        <Alert>
          <AlertDescription>
            Account created. Check your university email inbox and confirm the
            address to finish signing up, then sign in.
          </AlertDescription>
        </Alert>
        <Link
          href={ROUTES.LOGIN}
          className={cn(buttonVariants(), "h-11 w-full")}
        >
          Go to sign in
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      {formError ? (
        <Alert variant="destructive">
          <AlertDescription>{formError}</AlertDescription>
        </Alert>
      ) : null}

      <div className="space-y-2">
        <Label htmlFor="fullName">Full name</Label>
        <Input
          id="fullName"
          autoComplete="name"
          placeholder="Your full name, with titles if any"
          className={inputClass}
          aria-invalid={!!errors.fullName}
          {...register("fullName")}
        />
        <FieldError message={errors.fullName?.message} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">University email</Label>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          placeholder="name@university.edu"
          className={inputClass}
          aria-invalid={!!errors.email}
          {...register("email")}
        />
        <FieldError message={errors.email?.message} />
      </div>

      <div className="space-y-2">
        <Label>I am a</Label>
        <Select
          value={role}
          onValueChange={(value) => {
            if (value) setValue("role", value as RegisterInput["role"]);
          }}
        >
          <SelectTrigger className="h-11 w-full" aria-label="Account type">
            <SelectValue placeholder="Select account type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="student">Student</SelectItem>
            <SelectItem value="faculty">Faculty member</SelectItem>
          </SelectContent>
        </Select>
        <FieldError message={errors.role?.message} />
      </div>

      {role === "student" ? (
        <div className="space-y-2">
          <Label htmlFor="studentId">Student ID (NPM)</Label>
          <Input
            id="studentId"
            placeholder="e.g. 2023010001"
            className={inputClass}
            aria-invalid={!!errors.studentId}
            {...register("studentId")}
          />
          <FieldError message={errors.studentId?.message} />
        </div>
      ) : null}

      {role === "faculty" ? (
        <>
          <div className="space-y-2">
            <Label htmlFor="facultyId">Faculty ID (NIP/NIDN)</Label>
            <Input
              id="facultyId"
              placeholder="e.g. 199001012020011001"
              className={inputClass}
              aria-invalid={!!errors.facultyId}
              {...register("facultyId")}
            />
            <FieldError message={errors.facultyId?.message} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="specialization">Specialization</Label>
            <Input
              id="specialization"
              placeholder="e.g. Artificial Intelligence"
              className={inputClass}
              aria-invalid={!!errors.specialization}
              {...register("specialization")}
            />
            <FieldError message={errors.specialization?.message} />
          </div>
        </>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="department">Department / study program</Label>
          <Input
            id="department"
            placeholder="e.g. Computer Science"
            className={inputClass}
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
            className={inputClass}
            aria-invalid={!!errors.facultyName}
            {...register("facultyName")}
          />
          <FieldError message={errors.facultyName?.message} />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            placeholder="At least 8 characters"
            className={inputClass}
            aria-invalid={!!errors.password}
            {...register("password")}
          />
          <FieldError message={errors.password?.message} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="confirmPassword">Confirm password</Label>
          <Input
            id="confirmPassword"
            type="password"
            autoComplete="new-password"
            placeholder="Repeat the password"
            className={inputClass}
            aria-invalid={!!errors.confirmPassword}
            {...register("confirmPassword")}
          />
          <FieldError message={errors.confirmPassword?.message} />
        </div>
      </div>

      <Button type="submit" className="h-11 w-full" disabled={isSubmitting}>
        {isSubmitting ? "Creating account..." : "Create account"}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href={ROUTES.LOGIN} className="font-medium text-primary underline-offset-4 hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}
