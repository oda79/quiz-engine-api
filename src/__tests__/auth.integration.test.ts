import { describe, it, expect } from "@jest/globals";
import request from "supertest";
import { app } from "../app";
import { setupTestDb, closeTestDb } from "./helpers/testDb";

setupTestDb();
closeTestDb();

describe("Auth integration", () => {
  it("registers and logs in user", async () => {
    const registerResponse = await request(app)
      .post("/api/auth/register")
      .send({ email: "user1@example.com", password: "password123" })
      .expect(201);

    expect(registerResponse.body.user.email).toBe("user1@example.com");
    expect(registerResponse.body.user.role).toBe("user");
    expect(registerResponse.body.token).toBeTruthy();

    const loginResponse = await request(app)
      .post("/api/auth/login")
      .send({ email: "user1@example.com", password: "password123" })
      .expect(200);

    expect(loginResponse.body.user.email).toBe("user1@example.com");
    expect(loginResponse.body.token).toBeTruthy();
  });

  it("rejects duplicate registration", async () => {
    await request(app)
      .post("/api/auth/register")
      .send({ email: "dup@example.com", password: "password123" })
      .expect(201);

    const response = await request(app)
      .post("/api/auth/register")
      .send({ email: "dup@example.com", password: "password123" })
      .expect(409);

    expect(response.body.error).toBe("Email is already registered");
  });

  it("rejects invalid credentials", async () => {
    await request(app)
      .post("/api/auth/register")
      .send({ email: "user2@example.com", password: "password123" })
      .expect(201);

    const response = await request(app)
      .post("/api/auth/login")
      .send({ email: "user2@example.com", password: "wrong-pass" })
      .expect(401);

    expect(response.body.error).toBe("Invalid credentials");
  });
});
