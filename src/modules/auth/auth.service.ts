import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { AppError } from "../../shared/errors/AppError";
import { createUser, findUserByEmail, findUserById } from "./auth.repository";
import type { UserRow } from "./auth.repository";
import type { AuthResult, User } from "./auth.types";
import type { UserRole } from "../../shared/schemas/common.schemas";
import { getRequiredEnv } from "../../shared/config/env";

const JWT_SECRET = getRequiredEnv("JWT_SECRET");


function mapUserRowToUser(row: UserRow): User {
  return {
    id: row.id,
    email: row.email,
    passwordHash: row.password_hash,
    role: row.role,
  };
}

function signToken(params: {userId: number; role: UserRole}): string {
  return jwt.sign(
    {
      sub: params.userId,
      role: params.role,
    },
    JWT_SECRET,
    {
      expiresIn: "1h",
    }
  );
}

export function register(params: { email: string; password: string; role: UserRole }): AuthResult {
  const existingUser = findUserByEmail(params.email);
  if (existingUser) {
    throw new AppError(409, "Email is already registered");
  }

  const passwordHash = bcrypt.hashSync(params.password, 10);

  const newUserId = createUser({
    email: params.email,
    passwordHash,
    role: params.role,
  });

  if (newUserId === null) {
    throw new AppError(500, "Failed to create user");
  }

  const user = mapUserRowToUser(findUserById(newUserId)!);

  const token = signToken({ userId: user.id, role: user.role });

  return {
    token,
    user
  }
}

export function login(params: { email: string; password: string }): AuthResult {
  const user = findUserByEmail(params.email);
  if (!user) {
    throw new AppError(401, "Invalid credentials");
  }

  const userEntity = mapUserRowToUser(user);

  const passwordMatch = bcrypt.compareSync(params.password, userEntity.passwordHash);
  if (!passwordMatch) {
    throw new AppError(401, "Invalid credentials");
  }

  const token = signToken({ userId: user.id, role: user.role });

  return {
    token,
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
    }
  }
}