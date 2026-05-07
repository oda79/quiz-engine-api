import request from "supertest";
import bcrypt from "bcryptjs";
import { app } from "../../app";
import { db } from "../../shared/db/connection";

export async function registerAndLoginUser(email: string, password = "password123"): Promise<string> {
  await request(app)
    .post("/api/auth/register")
    .send({ email, password })
    .expect(201);

  const loginResponse = await request(app)
    .post("/api/auth/login")
    .send({ email, password })
    .expect(200);

  return loginResponse.body.token as string;
}

export async function createAdminAndLogin(email: string, password = "password123"): Promise<string> {
  const hash = bcrypt.hashSync(password, 10);
  db.prepare("INSERT INTO users (email, password_hash, role) VALUES (?, ?, 'admin')")
    .run(email, hash);

  const loginResponse = await request(app)
    .post("/api/auth/login")
    .send({ email, password })
    .expect(200);

  return loginResponse.body.token as string;
}
