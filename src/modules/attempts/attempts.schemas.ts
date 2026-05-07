import {z} from "zod";

export const createQuizAttemptBodySchema = z.object({
  quizId: z.number().int().positive()
});

export type CreateQuizAttemptBody = z.infer<typeof createQuizAttemptBodySchema>;

export const submitQuizBodySchema = z.object({
  answers: z.array(
    z.object({
      questionId: z.coerce.number().int().nonnegative(),
      selectedOptionIndex: z.coerce.number().int().nonnegative(),
    })
  )
  .min(1, "At least one answer must be provided")
});

export type SubmitQuizBody = z.infer<typeof submitQuizBodySchema>;