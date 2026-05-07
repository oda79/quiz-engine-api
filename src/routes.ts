import { Router } from "express";
import { authRouter } from "./modules/auth/auth.routes";
import { quizRouter } from "./modules/quizzes/quiz.routes";
import { attemptsRouter } from "./modules/attempts/attempts.routes";

export const router = Router();

router.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

router.use("/auth", authRouter);
router.use("/quizzes", quizRouter);
router.use("/quiz-attempts", attemptsRouter);