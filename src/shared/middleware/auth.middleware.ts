import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { UserRole } from "../schemas/common.schemas";
import { AppError } from "../errors/AppError";
import { getRequiredEnv } from "../config/env";

const JWT_SECRET = getRequiredEnv("JWT_SECRET");

type JwtPayload = {
  sub: number;
  role: UserRole;
};

export function authMiddleware(req: Request, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer ")) {
    throw new AppError(401, "Missing authorization token");
  }

  const token = header.slice("Bearer ".length);

  try {
    const payload = jwt.verify(token, JWT_SECRET) as unknown as JwtPayload;
    res.locals.user = { id: payload.sub, role: payload.role };
    next();
  } catch (err) {
    throw new AppError(401, "Invalid or expired token");
  }


} 