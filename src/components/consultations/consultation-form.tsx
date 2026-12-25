"use client";

import { useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  createConsultationSchema,
  type CreateConsultationInput,
} from "@/lib/validations/consultation.schema";
import { createConsultationAction } from "@/lib/actions/consultations.actions";
import { ROUTES } from "@/lib/constants";

export type FacultyOption = {
  id: string;
  full_name: string;
  specialization: string | null;
  department: string | null;
};

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="text-sm text-destructive">
      {message}
    </p>
  );
}

function todayString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function ConsultationForm({
  facultyOptions,
}: {
  facultyOptions: FacultyOption[];
}) {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  // Compute the date after mount so prerendering never reads the clock.
  const minDate = mounted ? todayString() : undefined;

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<CreateConsultationInput>({
    resolver: zodResolver(createConsultationSchema),
    defaultValues: {
      facultyId: "",
      consultationDate: "",
      startTime: "",
      endTime: "",
      purpose: "",
    },
  });

  async function onSubmit(values: CreateConsultationInput) {
    setFormError(null);
    const result = await createConsultationAction(values);

    if (result.status === "error") {
      setFormError(result.message);
      return;
    }

    toast.success("Consultation request submitted");
    router.push(ROUTES.CONSULTATIONS);
    router.refresh();
  }

  if (facultyOptions.length === 0) {
    return (
      <Alert>
        <AlertDescription>
          No faculty members are registered yet. Ask your administrator to add
          faculty accounts first, then submit a request.
        </AlertDescription>
      </Alert>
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
        <Label htmlFor="facultyId">Faculty member</Label>
        <Controller
          control={control}
          name="facultyId"
          render={({ field }) => (
            <Select
              value={field.value}
              onValueChange={(value) => field.onChange(value ?? "")}
            >
              <SelectTrigger id="facultyId" className="h-11 w-full">
                <SelectValue placeholder="Select a faculty member" />
              </SelectTrigger>
              <SelectContent>
                {facultyOptions.map((faculty) => (
                  <SelectItem key={faculty.id} value={faculty.id}>
                    {faculty.full_name}
                    {faculty.specialization
                      ? ` - ${faculty.specialization}`
                      : ""}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
        <FieldError message={errors.facultyId?.message} />
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="consultationDate">Date</Label>
          <Input
            id="consultationDate"
            type="date"
            min={minDate}
            className="h-11"
            aria-invalid={!!errors.consultationDate}
            {...register("consultationDate")}
          />
          <FieldError message={errors.consultationDate?.message} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="startTime">Start time (optional)</Label>
          <Input
            id="startTime"
            type="time"
            className="h-11"
            aria-invalid={!!errors.startTime}
            {...register("startTime")}
          />
          <FieldError message={errors.startTime?.message} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="endTime">End time (optional)</Label>
          <Input
            id="endTime"
            type="time"
            className="h-11"
            aria-invalid={!!errors.endTime}
            {...register("endTime")}
          />
          <FieldError message={errors.endTime?.message} />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="purpose">Purpose of the consultation</Label>
        <Textarea
          id="purpose"
          rows={5}
          placeholder="Briefly describe what you want to discuss, for example your thesis topic, assignment questions, or academic progress."
          aria-invalid={!!errors.purpose}
          {...register("purpose")}
        />
        <FieldError message={errors.purpose?.message} />
      </div>

      <div className="flex flex-wrap gap-3">
        <Button type="submit" className="h-11" disabled={isSubmitting}>
          {isSubmitting ? "Submitting..." : "Submit request"}
        </Button>
        <Button
          type="button"
          variant="outline"
          className="h-11"
          onClick={() => router.push(ROUTES.CONSULTATIONS)}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
