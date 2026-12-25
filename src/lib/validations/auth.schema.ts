import { z } from "zod";

export const loginSchema = z.object({
  email: z.email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, "Full name is required"),
    email: z.email("Enter a valid email address"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string().min(1, "Confirm your password"),
    role: z.enum(["student", "faculty"], {
      message: "Select whether you are a student or faculty member",
    }),
    studentId: z.string().trim().optional(),
    facultyId: z.string().trim().optional(),
    department: z.string().trim().min(2, "Department or study program is required"),
    facultyName: z.string().trim().min(2, "Faculty is required"),
    specialization: z.string().trim().optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  })
  .superRefine((data, ctx) => {
    if (data.role === "student" && !data.studentId?.trim()) {
      ctx.addIssue({
        code: "custom",
        path: ["studentId"],
        message: "Student ID (NPM) is required",
      });
    }
    if (data.role === "faculty") {
      if (!data.facultyId?.trim()) {
        ctx.addIssue({
          code: "custom",
          path: ["facultyId"],
          message: "Faculty ID (NIP/NIDN) is required",
        });
      }
      if (!data.specialization?.trim()) {
        ctx.addIssue({
          code: "custom",
          path: ["specialization"],
          message: "Specialization is required for faculty accounts",
        });
      }
    }
  });

export type RegisterInput = z.infer<typeof registerSchema>;
