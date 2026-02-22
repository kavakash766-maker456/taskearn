// src/utils/validators.ts - Input validation schemas with Zod
import { z } from "zod";

export const registerSchema = z.object({
  email: z.string().email("Invalid email"),
  username: z.string().min(3).max(20),
  password: z.string().min(6),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email"),
  password: z.string(),
});

export const createJobSchema = z.object({
  title: z.string().min(5).max(100),
  description: z.string().min(10).max(2000),
  instructions: z.string().min(10).max(2000),
  category: z.string(),
  skillTags: z.array(z.string()),
  budgetPerWorker: z.number().min(0.5),
  workersRequired: z.number().min(1),
  deadline: z.string().datetime(),
  proofType: z.array(z.enum(["TEXT", "IMAGE", "LINK"])),
  locationRestriction: z.array(z.string()).optional(),
  minWorkerRating: z.number().min(0).max(5).optional(),
  autoApprove: z.boolean().optional(),
});

export const submitJobSchema = z.object({
  submissionText: z.string().optional(),
  submissionLink: z.string().url().optional(),
  submissionImages: z.array(z.string()).optional(),
});

export const withdrawalSchema = z.object({
  amount: z.number().min(10),
  bankDetails: z.string().optional(),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type CreateJobInput = z.infer<typeof createJobSchema>;
export type SubmitJobInput = z.infer<typeof submitJobSchema>;
export type WithdrawalInput = z.infer<typeof withdrawalSchema>;
