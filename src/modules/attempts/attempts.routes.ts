import { Router } from "express";
import { authMiddleware } from "../../shared/middleware/auth.middleware";
import { roleMiddleware } from "../../shared/middleware/role.middleware";
import { asyncHandler } from "../../shared/middleware/asyncHandler";
import { validate } from "../../shared/middleware/validate.middleware";
import {
  createQuizAttemptController,
  submitQuizAttemptController,
  getQuizHistoryController
} from "./attempts.controller";
import { createQuizAttemptBodySchema, submitQuizBodySchema } from "./attempts.schemas";
import { idParamSchema } from "../../shared/schemas/common.schemas";

export const attemptsRouter = Router();

attemptsRouter.post(
  "/",
  authMiddleware,
  roleMiddleware("user"),
  validate({ body: createQuizAttemptBodySchema }),
  asyncHandler(createQuizAttemptController)
);

attemptsRouter.post(
  "/:id/submit",
  authMiddleware,
  roleMiddleware("user"),
  validate({ params: idParamSchema, body: submitQuizBodySchema }),
  asyncHandler(submitQuizAttemptController)
);

attemptsRouter.get(
  "/history",
  authMiddleware,
  roleMiddleware("user"),
  asyncHandler(getQuizHistoryController)
);