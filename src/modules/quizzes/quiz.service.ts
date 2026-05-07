import { AppError } from "../../shared/errors/AppError";
import {
  createQuiz,
  findQuizById,
  createQuestion,
  updateQuiz,
  deleteQuiz,
  QuizRow,
  listPublishedQuizzes,
  listAllQuizzes,
  findQuestionById,
  QuestionRow
} from "./quiz.repository";
import type { CreateQuestionBody, CreateQuizBody, UpdateQuizBody } from "./quiz.schemas";
import { Quiz, QuizQuestion } from "../../shared/types/quiz.types";

function mapQuizRowToQuiz(row: QuizRow): Quiz {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    timeLimitSeconds: row.time_limit_seconds,
    isPublished: !!row.is_published,
    createdBy: row.created_by,
  };
}

function mapQuestionRowToQuestion(row: QuestionRow): QuizQuestion {
  return {
    id: row.id,
    quizId: row.quiz_id,
    questionText: row.question_text,
    options: JSON.parse(row.options_json),
    correctOptionIndex: row.correct_option_index,
  };
}

export function createQuizService(params: { body: CreateQuizBody; adminId: number }): Quiz {
  const quizId = createQuiz({
    title: params.body.title,
    description: params.body.description ?? null,
    time_limit_seconds: params.body.timeLimitSeconds ?? null,
    is_published: params.body.isPublished ? 1 : 0,
    created_by: params.adminId,
  });

  if (quizId === null) {
    throw new AppError(500, "Failed to create quiz");
  }

  return mapQuizRowToQuiz(findQuizById(quizId)!);
}

export function listQuizzesForAdminService() {
  return listAllQuizzes().map(mapQuizRowToQuiz);
}

export function listQuizzesForUserService() {
  return listPublishedQuizzes().map(mapQuizRowToQuiz);
}


export function updateQuizService(params: { quizId: number; body: UpdateQuizBody }) {
  const existingQuiz = findQuizById(params.quizId);
  if (!existingQuiz) {
    throw new AppError(404, "Quiz not found");
  }

  const updatedQuiz = updateQuiz(params.quizId, {
    title: params.body.title ?? existingQuiz.title,
    description: params.body.description ?? existingQuiz.description,
    time_limit_seconds: params.body.timeLimitSeconds ?? existingQuiz.time_limit_seconds,
    is_published: Number(params.body.isPublished ?? existingQuiz.is_published),
  });

  if (updatedQuiz === null) {
    throw new AppError(500, "Failed to update quiz");
  }

  return mapQuizRowToQuiz(updatedQuiz);
}

export function deleteQuizService(quizId: number) {
  const deleted = deleteQuiz(quizId);
  if (!deleted) {
    throw new AppError(404, "Quiz not found");
  }

  return deleted;
}

export function addQuizQuestionService(params: { quizId: number; body: CreateQuestionBody }) {
  const existingQuiz = findQuizById(params.quizId);
  if (!existingQuiz) {
    throw new AppError(404, "Quiz not found");
  }

  const question = createQuestion({
    quizId: params.quizId,
    question_text: params.body.questionText,
    options: params.body.options,
    correct_option_index: params.body.correctOptionIndex,
  });

  if (question === null) {
    throw new AppError(500, "Failed to create quiz question");
  }

  return mapQuestionRowToQuestion(findQuestionById(question)!);
}