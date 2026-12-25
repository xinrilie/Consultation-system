"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  reviewConsultationSchema,
  type ReviewConsultationInput,
} from "@/lib/validations/consultation.schema";
import { reviewConsultationAction } from "@/lib/actions/consultations.actions";

type ReviewMode = "approved" | "rejected";

export function ReviewActions({ consultationId }: { consultationId: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<ReviewMode>("approved");
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ReviewConsultationInput>({
    resolver: zodResolver(reviewConsultationSchema),
    defaultValues: { status: "approved", rejectionReason: "", notes: "" },
  });

  function openDialog(nextMode: ReviewMode) {
    setMode(nextMode);
    setFormError(null);
    reset({
      status: nextMode,
      rejectionReason: "",
      notes: "",
    });
    setOpen(true);
  }

  async function onSubmit(values: ReviewConsultationInput) {
    setFormError(null);
    const result = await reviewConsultationAction(consultationId, values);

    if (result.status === "error") {
      setFormError(result.message);
      return;
    }

    toast.success(
      values.status === "approved"
        ? "Consultation approved"
        : "Consultation rejected"
    );
    setOpen(false);
    router.refresh();
  }

  return (
    <>
      <div className="flex flex-wrap gap-3">
        <Button type="button" className="h-11" onClick={() => openDialog("approved")}>
          Approve request
        </Button>
        <Button
          type="button"
          variant="outline"
          className="h-11"
          onClick={() => openDialog("rejected")}
        >
          Reject request
        </Button>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {mode === "approved" ? "Approve this request" : "Reject this request"}
            </DialogTitle>
            <DialogDescription>
              {mode === "approved"
                ? "The student will be notified that the consultation is confirmed."
                : "The student will be notified together with the reason you provide."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
            {formError ? (
              <Alert variant="destructive">
                <AlertDescription>{formError}</AlertDescription>
              </Alert>
            ) : null}

            {mode === "rejected" ? (
              <div className="space-y-2">
                <Label htmlFor="rejectionReason">Reason for rejection</Label>
                <Input
                  id="rejectionReason"
                  placeholder="e.g. Please resubmit with a topic outline"
                  className="h-11"
                  aria-invalid={!!errors.rejectionReason}
                  {...register("rejectionReason")}
                />
                {errors.rejectionReason ? (
                  <p role="alert" className="text-sm text-destructive">
                    {errors.rejectionReason.message}
                  </p>
                ) : null}
              </div>
            ) : null}

            <div className="space-y-2">
              <Label htmlFor="notes">Notes (optional)</Label>
              <Textarea
                id="notes"
                rows={3}
                placeholder="Add notes for the student, such as documents to bring"
                {...register("notes")}
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                className="h-11"
                onClick={() => setOpen(false)}
              >
                Back
              </Button>
              <Button
                type="submit"
                variant={mode === "rejected" ? "destructive" : "default"}
                className="h-11"
                disabled={isSubmitting}
              >
                {isSubmitting
                  ? "Saving..."
                  : mode === "approved"
                    ? "Confirm approval"
                    : "Confirm rejection"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
