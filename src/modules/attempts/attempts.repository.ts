import { db } from "../../shared/db/connection";
import { AttemptStatus } from "./attempts.types";

export type QuizQuestionRow = {
  id: number;
  quiz_id: number;
  question_text: string;
  options_json: string;
  correct_option_index: number;
}

export type QuizAttemptRow = {
  id: number;
  user_id: number;
  quiz_id: number;
  status: AttemptStatus;
  score: number | null;
  total_questions: number | null;
};

export type QuizHistoryRow = Omit<QuizAttemptRow, "user_id"> & {
  quiz_title: string;
  started_at: string;
  submitted_at: string | null;
};

export function createQuizAttempt(params: { userId: number, quizId: number }): number | null {
  const result = db.prepare(`
    INSERT INTO quiz_attempts (user_id, quiz_id, status)
    VALUES (?, ?, 'in_progress')
  `).run(params.userId, params.quizId);

  const id = Number(result.lastInsertRowid);
  return Number.isFinite(id) ? id : null;
}

export function findAttemptById(attemptId: number): QuizAttemptRow | null {
  const row = db.prepare(`
    SELECT
      id,
      user_id,
      quiz_id,
      status,
      score,
      total_questions
    FROM quiz_attempts WHERE id = ?
  `).get(attemptId) as QuizAttemptRow | undefined;

  return row ?? null;
}

export function getQuizQuestions(quizId: number): QuizQuestionRow[] {
  const rows = db.prepare(`
    SELECT
      id,
      quiz_id,
      question_text,
      options_json,
      correct_option_index
    FROM questions
    WHERE quiz_id = ?
    ORDER BY id ASC
  `).all(quizId) as QuizQuestionRow[];

  return rows;
}

export function saveQuizSubmission(params: {
  attemptId: number,
  answers: Array<{
    questionId: number,
    selectedOptionIndex: number,
    isCorrect: boolean
  }>; score: number; totalQuestions: number;
}): void {
  const transaction = db.transaction(() => {
    const insertAnswerStmt = db.prepare(`
        INSERT INTO attempt_answers (
          attempt_id, 
          question_id, 
          selected_option_index, 
          is_correct
        )
        VALUES (?, ?, ?, ?)
      `);

    for (const answer of params.answers) {
      insertAnswerStmt.run(
        params.attemptId,
        answer.questionId,
        answer.selectedOptionIndex,
        answer.isCorrect ? 1 : 0
      );
    }

    db.prepare(`
        UPDATE quiz_attempts
        SET status = 'completed',
            score = ?,
            total_questions = ?,
            submitted_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).run(params.score, params.totalQuestions, params.attemptId);
  });

  transaction();
}

export function getUserQuizHistory(userId: number): QuizHistoryRow[] {
  const rows = db.prepare(`
    SELECT
      qa.id,
      qa.quiz_id,
      q.title AS quiz_title,
      qa.score,
      qa.total_questions,
      qa.status,
      qa.started_at,
      qa.submitted_at
    FROM quiz_attempts qa
    INNER JOIN quizzes q
      ON q.id = qa.quiz_id
    WHERE qa.user_id = ?
    ORDER BY qa.created_at DESC
    `).all(userId) as QuizHistoryRow[];

  return rows;
}