import {z} from "zod";

export const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export const emailSchema = z.email().trim().toLowerCase();

export const passwordSchema = z.string().min(6, "Password must be at least 6 characters long");

export const userRoleSchema = z.enum(["admin", "user"]);

export type UserRole = z.infer<typeof userRoleSchema>;

export type AuthUser = { id: number; role: UserRole };