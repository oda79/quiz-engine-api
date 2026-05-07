import { Response, Request } from "express";
import { CreateQuizAttemptBody, SubmitQuizBody } from "./attempts.schemas";
import { 
  startQuizAttempt, 
  submitQuizAttempt,
  getQuizHistory } from "./attempts.service";
import { AuthUser } from "../../shared/schemas/common.schemas";

export async function createQuizAttemptController(_req: Request, res: Response) {
  const { body } = res.locals.validated as { body: CreateQuizAttemptBody };
  const user = res.locals.user as AuthUser;

  const attempt = startQuizAttempt({ userId: user.id, quizId: body.quizId });
  res.status(201).json(attempt);
}

export async function submitQuizAttemptController(_req: Request, res: Response) {
  const { params,body } = res.locals.validated as { params: { id: number }, body: SubmitQuizBody };
  const user = res.locals.user as AuthUser;

  const result = submitQuizAttempt({ userId: user.id, attemptId: params.id, body });
  res.json(result);
}

export async function getQuizHistoryController(_req: Request, res: Response) {
  const user = res.locals.user as AuthUser;

  const history = getQuizHistory(user.id);
  res.json(history);
}