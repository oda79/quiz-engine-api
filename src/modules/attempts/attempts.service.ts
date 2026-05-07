import { SubmitQuizBody } from "./attempts.schemas";
import {
  saveQuizSubmission,
  createQuizAttempt,
  findAttemptById,
  getQuizQuestions,
  getUserQuizHistory,
  QuizQuestionRow,
  QuizAttemptRow,
  QuizHistoryRow
} from "./attempts.repository"
import { findQuizByIdForAttempt } from "../quizzes/quiz.repository";
import { AppError } from "../../shared/errors/AppError";
import {
  QuizAttempt,  
  StartQuizAttemptResponse,
  SubmitQuizAttemptResponse,
  Quiz,
  QuizQuestion, 
  QuizHistory,
  QuizQuestionForAttempt
} from "./attempts.types";

function mapQuizHistory(row: QuizHistoryRow): QuizHistory {
  return {
    attemptId: row.id,
    quizId: row.quiz_id,
    quizTitle: row.quiz_title,
    score: row.score,
    totalQuestions: row.total_questions,
    status: row.status,
    startedAt: row.started_at,
    submittedAt: row.submitted_at,
  };
}

function mapQuestionRowToQuestion(row: QuizQuestionRow): QuizQuestion {
  return {
    id: row.id,
    quizId: row.quiz_id,
    questionText: row.question_text,
    options: JSON.parse(row.options_json),
    correctOptionIndex: row.correct_option_index,
  };
}

function mapQuestionRowToQuestionForAttempt(row: QuizQuestionRow): QuizQuestionForAttempt {
  return {
    id: row.id,
    questionText: row.question_text,
    options: JSON.parse(row.options_json),
  };
}

function mapAttemptRowToAttempt(row: QuizAttemptRow): QuizAttempt {
  return {
    id: row.id,
    userId: row.user_id,
    quizId: row.quiz_id,
    status: row.status,
    score: row.score,
    totalQuestions: row.total_questions,
  };
}

export function startQuizAttempt(params: { userId: number; quizId: number }): StartQuizAttemptResponse {
  const quiz = findQuizByIdForAttempt(params.quizId);
  if (quiz === null) {
    throw new AppError(404, "Quiz not found");
  }

  const quizEntity = {
    id: quiz.id,
    title: quiz.title,
    description: quiz.description,
    timeLimitSeconds: quiz.time_limit_seconds,
  };

  const questions = getQuizQuestions(params.quizId);

  if (questions.length === 0) {
    throw new AppError(400, "Quiz has no questions");
  }

  const attemptId = createQuizAttempt({ userId: params.userId, quizId: params.quizId });

  if (attemptId === null) {
    throw new AppError(500, "Failed to create quiz attempt");
  }

  return {
    attemptId: attemptId,
    quiz: {
      id: quizEntity.id,
      title: quizEntity.title,
      description: quizEntity.description,
      timeLimitSeconds: quizEntity.timeLimitSeconds,
    },
    questions: questions.map(mapQuestionRowToQuestionForAttempt),
  };
}

export function submitQuizAttempt(params: {
  userId: number;
  attemptId: number;
  body: SubmitQuizBody;
}): SubmitQuizAttemptResponse {
  const attempt = findAttemptById(params.attemptId);

  if (attempt === null) {
    throw new AppError(404, "Quiz attempt not found");
  }

  const attemptEntity = mapAttemptRowToAttempt(attempt);

  if (attemptEntity.userId !== params.userId) {
    throw new AppError(403, "You can only submit your own quiz attempts");
  }

  if (attemptEntity.status !== "in_progress") {
    throw new AppError(400, "Quiz attempt is not in progress");
  }

  const questions = getQuizQuestions(attemptEntity.quizId);

  if (params.body.answers.length !== questions.length) {
    throw new AppError(400, "All questions must be answered");
  }

  const questionMap = new Map(questions.map(q => [q.id, mapQuestionRowToQuestion(q)]));

  const seenQuestionIds = new Set<number>();

  const answersWithCorrectness = params.body.answers.map(answer => {
    const question = questionMap.get(answer.questionId);

    if (!question) {
      throw new AppError(400, `Question with ID ${answer.questionId} does not exist in this quiz`);
    }

    if (seenQuestionIds.has(answer.questionId)) {
      throw new AppError(400, `Duplicate answer for question ID ${answer.questionId}`);
    }

    seenQuestionIds.add(answer.questionId);

    const isCorrect = answer.selectedOptionIndex === question.correctOptionIndex;

    return {
      questionId: answer.questionId,
      selectedOptionIndex: answer.selectedOptionIndex,
      isCorrect,
    };
  })

  const score = answersWithCorrectness.filter(a => a.isCorrect).length;
  const totalQuestions = questions.length;

  saveQuizSubmission({
    attemptId: attempt.id,
    answers: answersWithCorrectness,
    score,
    totalQuestions,
  });

  return {
    attemptId: attempt.id,
    quizId: attemptEntity.quizId,
    score,
    totalQuestions,
    answers: answersWithCorrectness,
  };
}

export function getQuizHistory(userId: number): QuizHistory[] {
  return getUserQuizHistory(userId).map(mapQuizHistory);
} 