import type { Request, Response } from "express";
import {login, register } from "./auth.service";
import type { LoginBody, RegisterBody } from "./auth.schemas";

export async function registerController(_req: Request, res: Response): Promise<void> {
  const { body } = res.locals.validated as {body: RegisterBody};

  const result = register({
    email: body.email,
    password: body.password,
    role: "user", // Force role to "user" for all registrations
  });

  res.status(201).json(result);
}

export async function loginController(_req: Request, res: Response): Promise<void> {
  const { body } = res.locals.validated as {body: LoginBody};

  const result = login({
    email: body.email,
    password: body.password,
  });

  res.status(200).json(result);
}