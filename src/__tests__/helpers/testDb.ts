import { beforeAll, beforeEach, afterAll } from "@jest/globals";
import { runMigrations } from "../../shared/db/migrations";
import { db } from "../../shared/db/connection";

export function setupTestDb(): void {
  beforeAll(() => {
    runMigrations();
  });

  beforeEach(() => {
    db.exec(`
      DELETE FROM attempt_answers;
      DELETE FROM quiz_attempts;
      DELETE FROM questions;
      DELETE FROM quizzes;
      DELETE FROM users;
    `);
  });
}

export function closeTestDb(): void {
  afterAll(() => {
    db.close();
  });
}
