import { z } from "zod";

function todayString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export const createConsultationSchema = z
  .object({
    facultyId: z.uuid("Select a faculty member"),
    consultationDate: z
      .string()
      .min(1, "Pick a consultation date")
      .refine((value) => value >= todayString(), {
        message: "Consultation date cannot be in the past",
      }),
    startTime: z.string().optional(),
    endTime: z.string().optional(),
    purpose: z
      .string()
      .trim()
      .min(10, "Describe the purpose in at least 10 characters")
      .max(1000, "Purpose is too long"),
  })
  .refine(
    (data) =>
      !data.startTime || !data.endTime || data.endTime > data.startTime,
    {
      message: "End time must be after start time",
      path: ["endTime"],
    }
  );

export type CreateConsultationInput = z.infer<typeof createConsultationSchema>;

export const reviewConsultationSchema = z
  .object({
    status: z.enum(["approved", "rejected"]),
    rejectionReason: z.string().trim().max(500).optional(),
    notes: z.string().trim().max(1000).optional(),
  })
  .refine(
    (data) => data.status !== "rejected" || !!data.rejectionReason?.trim(),
    {
      message: "Give a reason when rejecting a request",
      path: ["rejectionReason"],
    }
  );

export type ReviewConsultationInput = z.infer<typeof reviewConsultationSchema>;
