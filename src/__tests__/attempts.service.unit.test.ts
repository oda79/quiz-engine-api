import { describe, it, expect, beforeEach, jest } from "@jest/globals";
import { AppError } from "../shared/errors/AppError";
import { startQuizAttempt, submitQuizAttempt } from "../modules/attempts/attempts.service";

jest.mock("../modules/attempts/attempts.repository", () => ({
  findAttemptById: jest.fn(),
  getQuizQuestions: jest.fn(),
  saveQuizSubmission: jest.fn(),
  createQuizAttempt: jest.fn(),
  getUserQuizHistory: jest.fn(),
}));
jest.mock("../modules/quizzes/quiz.repository", () => ({
  findQuizByIdForAttempt: jest.fn(),
}));

const attemptsRepo = jest.requireMock("../modules/attempts/attempts.repository") as {
  findAttemptById: ReturnType<typeof jest.fn>;
  getQuizQuestions: ReturnType<typeof jest.fn>;
  saveQuizSubmission: ReturnType<typeof jest.fn>;
  createQuizAttempt: ReturnType<typeof jest.fn>;
};
const quizRepo = jest.requireMock("../modules/quizzes/quiz.repository") as {
  findQuizByIdForAttempt: ReturnType<typeof jest.fn>;
};

describe("submitQuizAttempt unit", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("calculates score and saves submission", () => {
    attemptsRepo.findAttemptById.mockReturnValue({
      id: 1,
      user_id: 10,
      quiz_id: 20,
      status: "in_progress",
      score: null,
      total_questions: null,
    });

    attemptsRepo.getQuizQuestions.mockReturnValue([
      { id: 101, quiz_id: 20, question_text: "Q1", options_json: '["A","B"]', correct_option_index: 0 },
      { id: 102, quiz_id: 20, question_text: "Q2", options_json: '["A","B"]', correct_option_index: 1 },
    ]);

    const result = submitQuizAttempt({
      userId: 10,
      attemptId: 1,
      body: {
        answers: [
          { questionId: 101, selectedOptionIndex: 0 },
          { questionId: 102, selectedOptionIndex: 0 },
        ],
      },
    });

    expect(result.score).toBe(1);
    expect(result.totalQuestions).toBe(2);
    expect(attemptsRepo.saveQuizSubmission).toHaveBeenCalledTimes(1);
  });

  it("throws for duplicate answers", () => {
    attemptsRepo.findAttemptById.mockReturnValue({
      id: 1,
      user_id: 10,
      quiz_id: 20,
      status: "in_progress",
      score: null,
      total_questions: null,
    });

    attemptsRepo.getQuizQuestions.mockReturnValue([
      { id: 101, quiz_id: 20, question_text: "Q1", options_json: '["A","B"]', correct_option_index: 0 },
      { id: 102, quiz_id: 20, question_text: "Q2", options_json: '["A","B"]', correct_option_index: 1 },
    ]);

    expect(() =>
      submitQuizAttempt({
        userId: 10,
        attemptId: 1,
        body: {
          answers: [
            { questionId: 101, selectedOptionIndex: 0 },
            { questionId: 101, selectedOptionIndex: 1 },
          ],
        },
      })
    ).toThrow(AppError);
  });

  it("throws 404 when attempt does not exist", () => {
    attemptsRepo.findAttemptById.mockReturnValue(null);

    expect(() =>
      submitQuizAttempt({
        userId: 10,
        attemptId: 999,
        body: { answers: [{ questionId: 1, selectedOptionIndex: 0 }] },
      })
    ).toThrow(new AppError(404, "Quiz attempt not found"));
  });

  it("throws 403 when attempt belongs to another user", () => {
    attemptsRepo.findAttemptById.mockReturnValue({
      id: 1,
      user_id: 42,
      quiz_id: 20,
      status: "in_progress",
      score: null,
      total_questions: null,
    });

    expect(() =>
      submitQuizAttempt({
        userId: 10,
        attemptId: 1,
        body: { answers: [{ questionId: 101, selectedOptionIndex: 0 }] },
      })
    ).toThrow(new AppError(403, "You can only submit your own quiz attempts"));
  });

  it("throws 400 when attempt is not in progress", () => {
    attemptsRepo.findAttemptById.mockReturnValue({
      id: 1,
      user_id: 10,
      quiz_id: 20,
      status: "completed",
      score: 1,
      total_questions: 1,
    });

    expect(() =>
      submitQuizAttempt({
        userId: 10,
        attemptId: 1,
        body: { answers: [{ questionId: 101, selectedOptionIndex: 0 }] },
      })
    ).toThrow(new AppError(400, "Quiz attempt is not in progress"));
  });

  it("throws 400 when not all questions are answered", () => {
    attemptsRepo.findAttemptById.mockReturnValue({
      id: 1,
      user_id: 10,
      quiz_id: 20,
      status: "in_progress",
      score: null,
      total_questions: null,
    });
    attemptsRepo.getQuizQuestions.mockReturnValue([
      { id: 101, quiz_id: 20, question_text: "Q1", options_json: '["A","B"]', correct_option_index: 0 },
      { id: 102, quiz_id: 20, question_text: "Q2", options_json: '["A","B"]', correct_option_index: 1 },
    ]);

    expect(() =>
      submitQuizAttempt({
        userId: 10,
        attemptId: 1,
        body: { answers: [{ questionId: 101, selectedOptionIndex: 0 }] },
      })
    ).toThrow(new AppError(400, "All questions must be answered"));
  });
});

describe("startQuizAttempt unit", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("throws 400 when quiz has no questions", () => {
    quizRepo.findQuizByIdForAttempt.mockReturnValue({
      id: 20,
      title: "Quiz",
      description: null,
      time_limit_seconds: null,
    });
    attemptsRepo.getQuizQuestions.mockReturnValue([]);

    expect(() => startQuizAttempt({ userId: 1, quizId: 20 })).toThrow(
      new AppError(400, "Quiz has no questions")
    );
  });

  it("throws 500 when attempt creation fails", () => {
    quizRepo.findQuizByIdForAttempt.mockReturnValue({
      id: 20,
      title: "Quiz",
      description: null,
      time_limit_seconds: null,
    });
    attemptsRepo.getQuizQuestions.mockReturnValue([
      { id: 101, quiz_id: 20, question_text: "Q1", options_json: '["A","B"]', correct_option_index: 0 },
    ]);
    attemptsRepo.createQuizAttempt.mockReturnValue(null);

    expect(() => startQuizAttempt({ userId: 1, quizId: 20 })).toThrow(
      new AppError(500, "Failed to create quiz attempt")
    );
  });
});
