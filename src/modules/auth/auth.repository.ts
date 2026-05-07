import {db} from "../../shared/db/connection";
import {UserRole} from "../../shared/schemas/common.schemas";

export type UserRow = {
  id: number;
  email: string;
  password_hash: string;
  role: UserRole;
};

export function findUserByEmail(email: string): UserRow | undefined {
  const row = db
  .prepare(
    `SELECT id, email, password_hash, role FROM users WHERE email = ?`
  )
  .get(email) as UserRow | undefined;

  return row;
}

export function findUserById(userId: number): UserRow | undefined  {
  const row = db.prepare(
      `SELECT id, email, password_hash, role FROM users WHERE id = ?`
    )
    .get(userId) as UserRow | undefined;

  return row;
}

export function createUser(params: { email: string; passwordHash: string; role: UserRole }): number | null {
  const result = db
    .prepare(
      `INSERT INTO users (email, password_hash, role) VALUES (?, ?, ?)`
    )
    .run(params.email, params.passwordHash, params.role);

  const id = Number(result.lastInsertRowid);
  return Number.isFinite(id) ? id : null;
}