import { describe, it, expect } from "@jest/globals";
import request from "supertest";
import { app } from "../app";
import { setupTestDb, closeTestDb } from "./helpers/testDb";
import { createAdminAndLogin, registerAndLoginUser } from "./helpers/auth";

setupTestDb();
closeTestDb();

describe("Quizzes integration", () => {
  it("allows admin to create quiz and add question", async () => {
    const adminToken = await createAdminAndLogin("admin1@example.com");

    const createQuizResponse = await request(app)
      .post("/api/quizzes")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ title: "Math Quiz", description: "Numbers", isPublished: true })
      .expect(201);

    const quizId = createQuizResponse.body.id;
    expect(createQuizResponse.body.title).toBe("Math Quiz");

    const addQuestionResponse = await request(app)
      .post(`/api/quizzes/${quizId}/questions`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        questionText: "2 + 2 = ?",
        options: ["3", "4", "5"],
        correctOptionIndex: 1,
      })
      .expect(201);

    expect(addQuestionResponse.body.quizId).toBe(quizId);
    expect(addQuestionResponse.body.correctOptionIndex).toBe(1);
  });

  it("blocks user from creating quiz", async () => {
    const userToken = await registerAndLoginUser("user1@example.com");

    await request(app)
      .post("/api/quizzes")
      .set("Authorization", `Bearer ${userToken}`)
      .send({ title: "Should fail", description: "nope" })
      .expect(403);
  });

  it("shows only published quizzes to users", async () => {
    const adminToken = await createAdminAndLogin("admin2@example.com");
    const userToken = await registerAndLoginUser("user2@example.com");

    await request(app)
      .post("/api/quizzes")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ title: "Published", isPublished: true })
      .expect(201);

    await request(app)
      .post("/api/quizzes")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ title: "Unpublished", isPublished: false })
      .expect(201);

    const userList = await request(app)
      .get("/api/quizzes")
      .set("Authorization", `Bearer ${userToken}`)
      .expect(200);

    const titles = userList.body.map((q: { title: string }) => q.title);
    expect(titles).toContain("Published");
    expect(titles).not.toContain("Unpublished");
  });

  it("shows all quizzes to admin (published + unpublished)", async () => {
    const adminToken = await createAdminAndLogin("admin3@example.com");

    await request(app)
      .post("/api/quizzes")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ title: "Admin Published", isPublished: true })
      .expect(201);

    await request(app)
      .post("/api/quizzes")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ title: "Admin Unpublished", isPublished: false })
      .expect(201);

    const adminList = await request(app)
      .get("/api/quizzes")
      .set("Authorization", `Bearer ${adminToken}`)
      .expect(200);

    const titles = adminList.body.map((q: { title: string }) => q.title);
    expect(titles).toContain("Admin Published");
    expect(titles).toContain("Admin Unpublished");
  });

  it("blocks user from update/delete/add-question routes", async () => {
    const adminToken = await createAdminAndLogin("admin4@example.com");
    const userToken = await registerAndLoginUser("user4@example.com");

    const createQuizResponse = await request(app)
      .post("/api/quizzes")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ title: "Protected Quiz", isPublished: true })
      .expect(201);

    const quizId = createQuizResponse.body.id as number;

    await request(app)
      .patch(`/api/quizzes/${quizId}`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ title: "Hack" })
      .expect(403);

    await request(app)
      .delete(`/api/quizzes/${quizId}`)
      .set("Authorization", `Bearer ${userToken}`)
      .expect(403);

    await request(app)
      .post(`/api/quizzes/${quizId}/questions`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        questionText: "Blocked question",
        options: ["A", "B"],
        correctOptionIndex: 0,
      })
      .expect(403);
  });

  it("returns 404 for update/delete/add-question when quiz does not exist", async () => {
    const adminToken = await createAdminAndLogin("admin5@example.com");

    await request(app)
      .patch("/api/quizzes/999999")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ title: "Missing" })
      .expect(404);

    await request(app)
      .delete("/api/quizzes/999999")
      .set("Authorization", `Bearer ${adminToken}`)
      .expect(404);

    await request(app)
      .post("/api/quizzes/999999/questions")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        questionText: "Missing quiz question",
        options: ["A", "B"],
        correctOptionIndex: 1,
      })
      .expect(404);
  });
});
