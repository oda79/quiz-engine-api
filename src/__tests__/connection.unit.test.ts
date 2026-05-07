import { describe, it, expect, beforeEach, afterEach, jest } from "@jest/globals";

describe("db connection module", () => {
  beforeEach(() => {
    jest.resetModules();
  });

  afterEach(() => {
    delete process.env.DB_PATH;
    jest.restoreAllMocks();
    jest.resetModules();
  });

  it("does not create directory for in-memory DB", async () => {
    process.env.DB_PATH = ":memory:";

    const existsSync = jest.fn();
    const mkdirSync = jest.fn();
    const pragma = jest.fn();
    const DatabaseMock = jest.fn(() => ({ pragma }));

    jest.doMock("node:fs", () => ({
      __esModule: true,
      default: { existsSync, mkdirSync },
    }));

    jest.doMock("better-sqlite3", () => ({
      __esModule: true,
      default: DatabaseMock,
    }));

    await import("../shared/db/connection");

    expect(existsSync).not.toHaveBeenCalled();
    expect(mkdirSync).not.toHaveBeenCalled();
    expect(DatabaseMock).toHaveBeenCalledWith(":memory:");
    expect(pragma).toHaveBeenCalledWith("foreign_keys = ON");
  });

  it("creates directory when DB path is file and directory is missing", async () => {
    process.env.DB_PATH = "/tmp/quiz-tests/quiz-engine.db";

    const existsSync = jest.fn(() => false);
    const mkdirSync = jest.fn();
    const pragma = jest.fn();
    const DatabaseMock = jest.fn(() => ({ pragma }));

    jest.doMock("node:fs", () => ({
      __esModule: true,
      default: { existsSync, mkdirSync },
    }));

    jest.doMock("better-sqlite3", () => ({
      __esModule: true,
      default: DatabaseMock,
    }));

    await import("../shared/db/connection");

    expect(existsSync).toHaveBeenCalledWith("/tmp/quiz-tests");
    expect(mkdirSync).toHaveBeenCalledWith("/tmp/quiz-tests", { recursive: true });
    expect(DatabaseMock).toHaveBeenCalledWith("/tmp/quiz-tests/quiz-engine.db");
    expect(pragma).toHaveBeenCalledWith("foreign_keys = ON");
  });
});
