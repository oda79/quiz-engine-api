import { z } from "zod";

export const createQuizBodySchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().trim().optional(),
  timeLimitSeconds: z.coerce.number().int().positive().optional(),
  isPublished: z.boolean().default(true),
});

export const updateQuizBodySchema = createQuizBodySchema.partial();

export const createQuestionBodySchema = z.object({
  questionText: z.string().min(1, "Question text is required"),
  options: z.array(z.string().min(1, "Option text cannot be empty")).min(2, "At least 2 options are required"),
  correctOptionIndex: z.coerce.number().int().nonnegative()
}).refine((data) =>
  data.correctOptionIndex < data.options.length, {
  message: "Correct option index must be a valid index in the options array",
  path: ["correctOptionIndex"],
});

export type CreateQuizBody = z.infer<typeof createQuizBodySchema>;
export type UpdateQuizBody = z.infer<typeof updateQuizBodySchema>;
export type CreateQuestionBody = z.infer<typeof createQuestionBodySchema>;