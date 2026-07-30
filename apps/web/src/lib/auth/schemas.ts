import { z } from "zod";

// Request-shape validation only. Business rules (password policy, email
// normalization) live in @ccna/core/auth and run inside the service layer.
export const registerSchema = z.object({
  email: z.string().min(1),
  password: z.string().min(1),
  displayName: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().min(1),
  password: z.string().min(1),
});
