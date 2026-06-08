import { z } from "zod";

const optionalNumber = z
  .string()
  .optional()
  .transform((value) => {
    if (!value) return undefined;
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : undefined;
  });

export const searchParamsSchema = z.object({
  query: z.string().trim().max(80).optional(),
  state: z.string().trim().max(60).optional(),
  program: z.string().trim().max(80).optional(),
  exam: z.string().trim().max(60).optional(),
  minRating: optionalNumber,
  maxFees: optionalNumber,
  page: optionalNumber,
  pageSize: optionalNumber,
  sort: z.enum(["rating", "fees", "placements", "name"]).optional()
});

export const predictorSchema = z.object({
  exam: z.string().trim().min(1, "Choose an exam"),
  rank: z.coerce.number().int().positive("Rank must be a positive number"),
  program: z.string().trim().optional()
});

export const authSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  email: z.string().trim().email().toLowerCase(),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Za-z]/, "Password must include a letter")
    .regex(/[0-9]/, "Password must include a number")
});

export const savedCollegeSchema = z.object({
  collegeId: z.string().trim().min(1)
});

export const savedComparisonSchema = z.object({
  name: z.string().trim().min(1).max(80).optional(),
  collegeIds: z.array(z.string().trim().min(1)).min(2).max(3)
});

export const discussionQuestionSchema = z.object({
  title: z.string().trim().min(6, "Question title should be at least 6 characters").max(120),
  body: z.string().trim().min(12, "Question details should be at least 12 characters").max(800)
});

export const discussionAnswerSchema = z.object({
  body: z.string().trim().min(8, "Answer should be at least 8 characters").max(800)
});

export const adminImportSchema = z.object({
  csv: z.string().min(20, "CSV content is required"),
  token: z.string().optional()
});
