import { db } from "../../shared/db/connection";
import { QuizRowForAttempt } from "../../shared/types/quiz.types";

export type QuizRow = {
  id: number;
  title: string;
  description: string | null;
  time_limit_seconds: number | null;
  is_published: number;
  created_by: number;
};

export type QuestionRow = {
  id: number;
  quiz_id: number;
  question_text: string;
  options_json: string;
  correct_option_index: number;
};

export function createQuiz(params: {
  title: string;
  description: string | null;
  time_limit_seconds: number | null;
  is_published: number;
  created_by: number;
}): number | null {
  const result = db.prepare(`
    INSERT INTO quizzes (title, description, time_limit_seconds, is_published, created_by)
    VALUES (?, ?, ?, ?, ?)
  `).run(
    params.title,
    params.description ?? null,
    params.time_limit_seconds ?? null,
    params.is_published,
    params.created_by
  );

  const id = Number(result.lastInsertRowid);
  return Number.isFinite(id) ? id : null;

}

export function findQuizById(id: number): QuizRow | null {
  const row = db.prepare(`
    SELECT id, title, description, time_limit_seconds, is_published, created_by
    FROM quizzes
    WHERE id = ?
  `).get(id) as QuizRow | undefined;

  return row ?? null;
}

export function findQuizByIdForAttempt(id: number): QuizRowForAttempt | null {
  const row = db.prepare(`
    SELECT id, title, description, time_limit_seconds
    FROM quizzes
    WHERE id = ? AND is_published = 1
  `).get(id) as QuizRowForAttempt | undefined;

  return row ?? null;
}

export function listAllQuizzes(): QuizRow[] {
  const rows = db.prepare(`
    SELECT id, title, description, time_limit_seconds, is_published, created_by
    FROM quizzes
    ORDER BY id DESC
  `).all() as QuizRow[];

  return rows;
}

export function listPublishedQuizzes(): QuizRow[] {
  const rows = db.prepare(`
    SELECT id, title, description, time_limit_seconds, is_published, created_by
    FROM quizzes
    WHERE is_published = 1
    ORDER BY id DESC
  `).all() as QuizRow[];

  return rows;
}

export function updateQuiz(id: number, params: {
  title: string;
  description: string | null;
  time_limit_seconds: number | null;
  is_published: number;
}): QuizRow | null {
  const existingQuiz = findQuizById(id);
  if (!existingQuiz) {
    return null;
  }

  const updatedQuiz = {
    ...existingQuiz,
    ...params,
  };

  db.prepare(`
    UPDATE quizzes
    SET title = ?, description = ?, time_limit_seconds = ?, is_published = ?
    WHERE id = ?
  `).run(
    updatedQuiz.title,
    updatedQuiz.description ?? null,
    updatedQuiz.time_limit_seconds ?? null,
    updatedQuiz.is_published,
    id
  );

  return updatedQuiz;
}

export function deleteQuiz(id: number): boolean {
  const result = db.prepare(`
    DELETE FROM quizzes
    WHERE id = ?
  `).run(id);

  return result.changes > 0;
}

export function createQuestion(
  params: {
    quizId: number;
    question_text: string;
    options: string[];
    correct_option_index: number
  }): number | null {

  const result = db.prepare(`
    INSERT INTO questions (
      quiz_id,
      question_text,
      options_json,
      correct_option_index
    )
    VALUES (?, ?, ?, ?)
  `).run(
    params.quizId,
    params.question_text,
    JSON.stringify(params.options),
    params.correct_option_index,
  );

  const id = Number(result.lastInsertRowid);
  return Number.isFinite(id) ? id : null;

}

export function findQuestionById(id: number): QuestionRow | null {
  const row = db.prepare(`
    SELECT id, quiz_id, question_text, options_json, correct_option_index
    FROM questions
    WHERE id = ?
  `).get(id) as QuestionRow | undefined;

  return row ?? null;
}