import { describe, it, expect } from "@jest/globals";
import { db } from "../shared/db/connection";
import { setupTestDb, closeTestDb } from "./helpers/testDb";
import { updateQuiz } from "../modules/quizzes/quiz.repository";

setupTestDb();
closeTestDb();

describe("quiz.repository updateQuiz", () => {
  it("returns null when quiz does not exist", () => {
    const result = updateQuiz(999999, {
      title: "Missing",
      description: null,
      time_limit_seconds: null,
      is_published: 1,
    });

    expect(result).toBeNull();
  });

  it("updates and returns merged quiz row", () => {
    const adminRes = db
      .prepare("INSERT INTO users (email, password_hash, role) VALUES (?, ?, 'admin')")
      .run("repo-admin@example.com", "hash");

    const adminId = Number(adminRes.lastInsertRowid);

    const quizRes = db
      .prepare(
        "INSERT INTO quizzes (title, description, time_limit_seconds, is_published, created_by) VALUES (?, ?, ?, ?, ?)"
      )
      .run("Old title", "Old desc", 30, 1, adminId);

    const quizId = Number(quizRes.lastInsertRowid);

    const updated = updateQuiz(quizId, {
      title: "New title",
      description: null,
      time_limit_seconds: 120,
      is_published: 0,
    });

    expect(updated).toEqual({
      id: quizId,
      title: "New title",
      description: null,
      time_limit_seconds: 120,
      is_published: 0,
      created_by: adminId,
    });

    const row = db
      .prepare("SELECT id, title, description, time_limit_seconds, is_published, created_by FROM quizzes WHERE id = ?")
      .get(quizId) as {
      id: number;
      title: string;
      description: string | null;
      time_limit_seconds: number | null;
      is_published: number;
      created_by: number;
    };

    expect(row).toEqual(updated);
  });
});
