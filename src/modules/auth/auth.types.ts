import { UserRole } from "../../shared/schemas/common.schemas";

export type AuthResult = {
  token: string;
  user: {
    id: number;
    email: string;
    role: UserRole;
  } 
}

export type User = {
  id: number;
  email: string;
  passwordHash: string;
  role: UserRole;
}