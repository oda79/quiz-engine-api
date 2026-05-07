import { Router } from "express";
import { idParamSchema } from "../../shared/schemas/common.schemas";
import { asyncHandler } from "../../shared/middleware/asyncHandler";
import { authMiddleware } from "../../shared/middleware/auth.middleware";
import { roleMiddleware } from "../../shared/middleware/role.middleware";
import { createQuizController, listQuizzesController, updateQuizController, deleteQuizController, addQuestionController } from "./quiz.controller";
import { validate } from "../../shared/middleware/validate.middleware";
import { createQuestionBodySchema, createQuizBodySchema, updateQuizBodySchema } from "./quiz.schemas";

export const quizRouter = Router();

quizRouter.get(
  "/",
  authMiddleware,
  asyncHandler(listQuizzesController)
);

quizRouter.post(
  "/",
  authMiddleware,
  roleMiddleware("admin"),
  validate({ body: createQuizBodySchema }),
  asyncHandler(createQuizController)
);

quizRouter.patch(
  "/:id",
  authMiddleware,
  roleMiddleware("admin"),
  validate({ params: idParamSchema, body: updateQuizBodySchema }),
  asyncHandler(updateQuizController)
);

quizRouter.delete(
  "/:id",
  authMiddleware,
  roleMiddleware("admin"),
  validate({ params: idParamSchema }),
  asyncHandler(deleteQuizController)
);

quizRouter.post(
  "/:id/questions",
  authMiddleware,
  roleMiddleware("admin"),
  validate({ params: idParamSchema, body: createQuestionBodySchema }),
  asyncHandler(addQuestionController)
);