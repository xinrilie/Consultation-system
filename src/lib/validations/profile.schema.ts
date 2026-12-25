import { z } from "zod";

export const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required"),
  department: z.string().trim().max(120).optional(),
  facultyName: z.string().trim().max(120).optional(),
  specialization: z.string().trim().max(120).optional(),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
