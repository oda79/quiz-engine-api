import { describe, it, expect, jest } from "@jest/globals";
import { z } from "zod";
import type { Response } from "express";
import { errorMiddleware } from "../shared/middleware/error.middleware";
import { AppError } from "../shared/errors/AppError";

function createResMock(): Response {
  const res = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
  } as unknown as Response;

  return res;
}

describe("errorMiddleware", () => {
  it("returns 400 for ZodError", () => {
    const res = createResMock();
    const schema = z.object({ name: z.string() });
    const parsed = schema.safeParse({ name: 42 });
    if (parsed.success) {
      throw new Error("Expected parse to fail");
    }

    errorMiddleware(parsed.error, {} as never, res, {} as never);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ error: "Validation Error" })
    );
  });

  it("returns AppError status and payload", () => {
    const res = createResMock();

    errorMiddleware(new AppError(403, "Forbidden", { reason: "role" }), {} as never, res, {} as never);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json).toHaveBeenCalledWith({
      error: "Forbidden",
      details: { reason: "role" },
    });
  });

  it("returns 500 for unknown errors", () => {
    const res = createResMock();
    const consoleSpy = jest.spyOn(console, "error").mockImplementation(() => undefined);

    errorMiddleware(new Error("boom"), {} as never, res, {} as never);

    expect(consoleSpy).toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: "Internal Server Error" });
  });
});
