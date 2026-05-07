import { describe, it, expect, beforeEach, jest } from "@jest/globals";
import { AppError } from "../shared/errors/AppError";
import { register, login } from "../modules/auth/auth.service";

jest.mock("../modules/auth/auth.repository", () => ({
  findUserByEmail: jest.fn(),
  createUser: jest.fn(),
  findUserById: jest.fn(),
}));

const authRepo = jest.requireMock("../modules/auth/auth.repository") as {
  findUserByEmail: ReturnType<typeof jest.fn>;
  createUser: ReturnType<typeof jest.fn>;
  findUserById: ReturnType<typeof jest.fn>;
};

describe("auth.service unit", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("register throws 500 when repository createUser returns null", () => {
    authRepo.findUserByEmail.mockReturnValue(undefined);
    authRepo.createUser.mockReturnValue(null);

    expect(() =>
      register({ email: "new@example.com", password: "password123", role: "user" })
    ).toThrow(new AppError(500, "Failed to create user"));
  });

  it("login throws 401 when user is not found", () => {
    authRepo.findUserByEmail.mockReturnValue(undefined);

    expect(() =>
      login({ email: "missing@example.com", password: "password123" })
    ).toThrow(new AppError(401, "Invalid credentials"));
  });
});
