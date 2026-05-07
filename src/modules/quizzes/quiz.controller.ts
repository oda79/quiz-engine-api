import type { Request, Response } from "express";
import type { CreateQuestionBody, CreateQuizBody, UpdateQuizBody } from "./quiz.schemas";
import { createQuizService, updateQuizService, deleteQuizService, addQuizQuestionService, listQuizzesForUserService, listQuizzesForAdminService } from "./quiz.service";
import { AuthUser } from "../../shared/schemas/common.schemas";

export async function createQuizController(_req: Request, res: Response): Promise<void> {
  const { body } = res.locals.validated as { body: CreateQuizBody };
  const user = res.locals.user as AuthUser;

  const quiz = createQuizService({ body, adminId: user.id });

  res.status(201).json(quiz);
}

export async function listQuizzesController(_req: Request, res: Response): Promise<void> {
  const user = res.locals.user as AuthUser;

  let quizzes = [];
  if (user.role === "user") {
    quizzes = listQuizzesForUserService();
  } else {
    quizzes = listQuizzesForAdminService();
  }

  res.json(quizzes);
}

export async function updateQuizController(_req: Request, res: Response): Promise<void> {
  const { body, params } = res.locals.validated as { body: UpdateQuizBody; params: { id: number } };

  const quiz = updateQuizService({ quizId: params.id, body });

  res.json(quiz);
}

export async function deleteQuizController(_req: Request, res: Response): Promise<void> {
  const { params } = res.locals.validated as { params: { id: number } };

  deleteQuizService(params.id);

  res.status(204).send();
}

export async function addQuestionController(_req: Request, res: Response): Promise<void> {
  const { body, params } = res.locals.validated as { body: CreateQuestionBody; params: { id: number } };

  const question = addQuizQuestionService({ quizId: params.id, body });

  res.status(201).json(question);
}