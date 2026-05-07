import {Router} from "express";
import { validate } from "../../shared/middleware/validate.middleware";
import { asyncHandler } from "../../shared/middleware/asyncHandler";
import { loginController, registerController } from "./auth.controller";
import { loginBodySchema, registerBodySchema } from "./auth.schemas";

export const authRouter = Router();

authRouter.post("/register", validate({ body: registerBodySchema }), asyncHandler(registerController));
authRouter.post("/login", validate({ body: loginBodySchema }), asyncHandler(loginController));