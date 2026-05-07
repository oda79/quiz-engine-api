import type { Request, Response, NextFunction } from "express";
import { AppError } from "../errors/AppError";
import type { UserRole } from "../schemas/common.schemas";

export function roleMiddleware(...allowedRoles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const user = res.locals.user as { id: number; role: UserRole } | undefined;

    if (!user) {
      throw new AppError(401, "Authentication required");
    }

    if (!allowedRoles.includes(user.role)) {
      throw new AppError(403, "Insufficient permissions");
    }

    next();
  };
}