import { describe, it, expect } from "@jest/globals";
import request from "supertest";
import { app } from "../app";
import { setupTestDb, closeTestDb } from "./helpers/testDb";
import { createAdminAndLogin, registerAndLoginUser } from "./helpers/auth";

setupTestDb();
closeTestDb();

async function createQuizWithQuestions(adminToken: string, isPublished = true): Promise<number> {
  const quizResponse = await request(app)
    .post("/api/quizzes")
    .set("Authorization", `Bearer ${adminToken}`)
    .send({ title: "General Quiz", isPublished })
    .expect(201);

  const quizId = quizResponse.body.id as number;

  await request(app)
    .post(`/api/quizzes/${quizId}/questions`)
    .set("Authorization", `Bearer ${adminToken}`)
    .send({
      questionText: "Capital of France?",
      options: ["Paris", "Rome", "Berlin"],
      correctOptionIndex: 0,
    })
    .expect(201);

  await request(app)
    .post(`/api/quizzes/${quizId}/questions`)
    .set("Authorization", `Bearer ${adminToken}`)
    .send({
      questionText: "5 * 5 = ?",
      options: ["20", "25", "30"],
      correctOptionIndex: 1,
    })
    .expect(201);

  return quizId;
}

describe("Attempts integration", () => {
  it("starts and submits attempt successfully", async () => {
    const adminToken = await createAdminAndLogin("admin3@example.com");
    const userToken = await registerAndLoginUser("user3@example.com");

    const quizId = await createQuizWithQuestions(adminToken, true);

    const startResponse = await request(app)
      .post("/api/quiz-attempts")
      .set("Authorization", `Bearer ${userToken}`)
      .send({ quizId })
      .expect(201);

    expect(startResponse.body.questions).toHaveLength(2);
    expect(startResponse.body.questions[0].correctOptionIndex).toBeUndefined();

    const attemptId = startResponse.body.attemptId as number;
    const [q1, q2] = startResponse.body.questions as Array<{ id: number }>;

    const submitResponse = await request(app)
      .post(`/api/quiz-attempts/${attemptId}/submit`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        answers: [
          { questionId: q1!.id, selectedOptionIndex: 0 },
          { questionId: q2!.id, selectedOptionIndex: 1 },
        ],
      })
      .expect(200);

    expect(submitResponse.body.score).toBe(2);
    expect(submitResponse.body.totalQuestions).toBe(2);
  });

  it("rejects starting unpublished quiz", async () => {
    const adminToken = await createAdminAndLogin("admin4@example.com");
    const userToken = await registerAndLoginUser("user4@example.com");

    const quizId = await createQuizWithQuestions(adminToken, false);

    await request(app)
      .post("/api/quiz-attempts")
      .set("Authorization", `Bearer ${userToken}`)
      .send({ quizId })
      .expect(404);
  });

  it("rejects duplicate answers and wrong question IDs", async () => {
    const adminToken = await createAdminAndLogin("admin5@example.com");
    const userToken = await registerAndLoginUser("user5@example.com");
    const quizId = await createQuizWithQuestions(adminToken, true);

    const startResponse = await request(app)
      .post("/api/quiz-attempts")
      .set("Authorization", `Bearer ${userToken}`)
      .send({ quizId })
      .expect(201);

    const attemptId = startResponse.body.attemptId as number;
    const questionId = startResponse.body.questions[0].id as number;

    await request(app)
      .post(`/api/quiz-attempts/${attemptId}/submit`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        answers: [
          { questionId, selectedOptionIndex: 0 },
          { questionId, selectedOptionIndex: 1 },
        ],
      })
      .expect(400);

    const startResponse2 = await request(app)
      .post("/api/quiz-attempts")
      .set("Authorization", `Bearer ${userToken}`)
      .send({ quizId })
      .expect(201);

    const attemptId2 = startResponse2.body.attemptId as number;
    const [a, b] = startResponse2.body.questions as Array<{ id: number }>;

    await request(app)
      .post(`/api/quiz-attempts/${attemptId2}/submit`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        answers: [
          { questionId: a!.id, selectedOptionIndex: 0 },
          { questionId: 999999, selectedOptionIndex: 0 },
        ],
      })
      .expect(400);

    await request(app)
      .post(`/api/quiz-attempts/${attemptId2}/submit`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        answers: [
          { questionId: a!.id, selectedOptionIndex: 0 },
          { questionId: b!.id, selectedOptionIndex: 0 },
        ],
      })
      .expect(200);

    const historyResponse = await request(app)
      .get("/api/quiz-attempts/history")
      .set("Authorization", `Bearer ${userToken}`)
      .expect(200);

    expect(historyResponse.body.length).toBeGreaterThan(0);
    expect(historyResponse.body[0]).toHaveProperty("attemptId");
  });
});
