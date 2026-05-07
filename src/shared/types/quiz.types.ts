export type QuizRowForAttempt = {
  id: number;
  title: string;
  description: string | null;
  time_limit_seconds: number | null;
};

export type Quiz = {
  id: number;
  title: string;
  description: string | null;
  timeLimitSeconds: number | null;
  isPublished: boolean;
  createdBy: number;
};

export type QuizQuestion = {
  id: number;
  quizId: number;
  questionText: string;
  options: string[];
  correctOptionIndex: number;
}

export type QuizQuestionForAttempt = Omit<QuizQuestion, "quizId" | "correctOptionIndex">; 
