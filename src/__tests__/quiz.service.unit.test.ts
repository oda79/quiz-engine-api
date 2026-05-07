import { describe, it, expect, beforeEach, jest } from "@jest/globals";
import { AppError } from "../shared/errors/AppError";
import {
  createQuizService,
  updateQuizService,
  deleteQuizService,
  addQuizQuestionService,
} from "../modules/quizzes/quiz.service";

jest.mock("../modules/quizzes/quiz.repository", () => ({
  createQuiz: jest.fn(),
  findQuizById: jest.fn(),
  createQuestion: jest.fn(),
  updateQuiz: jest.fn(),
  deleteQuiz: jest.fn(),
  listPublishedQuizzes: jest.fn(),
  listAllQuizzes: jest.fn(),
  findQuestionById: jest.fn(),
}));

const quizRepo = jest.requireMock("../modules/quizzes/quiz.repository") as {
  createQuiz: ReturnType<typeof jest.fn>;
  findQuizById: ReturnType<typeof jest.fn>;
  createQuestion: ReturnType<typeof jest.fn>;
  updateQuiz: ReturnType<typeof jest.fn>;
  deleteQuiz: ReturnType<typeof jest.fn>;
  findQuestionById: ReturnType<typeof jest.fn>;
};

describe("quiz.service unit", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("createQuizService throws 500 when repository create returns null", () => {
    quizRepo.createQuiz.mockReturnValue(null);

    expect(() =>
      createQuizService({
        body: {
          title: "Quiz",
          description: "Desc",
          timeLimitSeconds: 60,
          isPublished: true,
        },
        adminId: 1,
      })
    ).toThrow(new AppError(500, "Failed to create quiz"));
  });

  it("updateQuizService maps updates and returns mapped quiz", () => {
    quizRepo.findQuizById.mockReturnValue({
      id: 10,
      title: "Old",
      description: "Old desc",
      time_limit_seconds: 30,
      is_published: 1,
      created_by: 99,
    });

    quizRepo.updateQuiz.mockReturnValue({
      id: 10,
      title: "New",
      description: "New desc",
      time_limit_seconds: 45,
      is_published: 0,
      created_by: 99,
    });

    const result = updateQuizService({
      quizId: 10,
      body: {
        title: "New",
        description: "New desc",
        timeLimitSeconds: 45,
        isPublished: false,
      },
    });

    expect(quizRepo.updateQuiz).toHaveBeenCalledWith(10, {
      title: "New",
      description: "New desc",
      time_limit_seconds: 45,
      is_published: 0,
    });

    expect(result).toMatchObject({
      id: 10,
      title: "New",
      description: "New desc",
      timeLimitSeconds: 45,
      isPublished: false,
      createdBy: 99,
    });
  });

  it("updateQuizService throws 500 when repository update returns null", () => {
    quizRepo.findQuizById.mockReturnValue({
      id: 10,
      title: "Old",
      description: null,
      time_limit_seconds: null,
      is_published: 1,
      created_by: 99,
    });
    quizRepo.updateQuiz.mockReturnValue(null);

    expect(() =>
      updateQuizService({ quizId: 10, body: { title: "x" } })
    ).toThrow(new AppError(500, "Failed to update quiz"));
  });

  it("deleteQuizService returns true when delete succeeds", () => {
    quizRepo.deleteQuiz.mockReturnValue(true);

    const result = deleteQuizService(10);

    expect(result).toBe(true);
    expect(quizRepo.deleteQuiz).toHaveBeenCalledWith(10);
  });

  it("addQuizQuestionService throws 500 when createQuestion returns null", () => {
    quizRepo.findQuizById.mockReturnValue({
      id: 10,
      title: "Quiz",
      description: null,
      time_limit_seconds: null,
      is_published: 1,
      created_by: 99,
    });
    quizRepo.createQuestion.mockReturnValue(null);

    expect(() =>
      addQuizQuestionService({
        quizId: 10,
        body: {
          questionText: "Q",
          options: ["A", "B"],
          correctOptionIndex: 1,
        },
      })
    ).toThrow(new AppError(500, "Failed to create quiz question"));
  });
});
