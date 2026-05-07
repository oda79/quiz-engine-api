
export * from "../../shared/types/quiz.types";

export type AttemptStatus = "in_progress" | "completed" | "expired";

export type QuizAttempt = {
  id: number;
  userId: number;
  quizId: number;
  status: AttemptStatus;
  score: number | null;
  totalQuestions: number | null;
};

export type QuizHistory = {
  attemptId: number;
  quizId: number;
  quizTitle: string;
  score: number | null;
  totalQuestions: number | null;
  status: AttemptStatus;
  startedAt: string;
  submittedAt: string | null;
};  

export type StartQuizAttemptResponse = {
  attemptId: number,
  quiz: {
    id: number,
    title: string,
    description: string | null,
    timeLimitSeconds: number | null,
  },
  questions: Array<{
    id: number,
    questionText: string,
    options: string[],
  }>,
};

export type SubmitQuizAttemptResponse = {
  attemptId: number,
  quizId: number,
  score: number,
  totalQuestions: number,
  answers: Array<{
    questionId: number,
    selectedOptionIndex: number,
    isCorrect: boolean,
  }>
};