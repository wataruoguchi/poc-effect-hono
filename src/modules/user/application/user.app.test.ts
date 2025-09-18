import { Effect, Layer } from "effect";
import { describe, expect, it, vi } from "vitest";
import { DatabaseError } from "../../shared/infra/database.service.js";
import { userNameExists } from "../domain/user.domain.js";
import {
  UserRepositoryService,
  type UserRepository,
} from "../domain/user.repository.js";

// Mock repository for testing
const createMockRepository = (existsByNameResult: boolean): UserRepository => ({
  existsByName: vi.fn().mockReturnValue(Effect.succeed(existsByNameResult)),
  findById: vi.fn().mockReturnValue(Effect.succeed(null)),
  save: vi
    .fn()
    .mockReturnValue(Effect.succeed({ id: "test-id", name: "test-name" })),
});

describe("User Application Service", () => {
  it("should check if username exists with dependencies", async () => {
    const mockRepository = createMockRepository(true);
    const layer = Layer.succeed(UserRepositoryService, mockRepository);

    const result = await Effect.runPromise(
      Effect.provide(userNameExists("john_doe"), layer),
    );

    expect(result).toBe(true);
    expect(mockRepository.existsByName).toHaveBeenCalledWith("john_doe");
  });

  it("should return false when username does not exist", async () => {
    const mockRepository = createMockRepository(false);
    const layer = Layer.succeed(UserRepositoryService, mockRepository);

    const result = await Effect.runPromise(
      Effect.provide(userNameExists("nonexistent"), layer),
    );

    expect(result).toBe(false);
    expect(mockRepository.existsByName).toHaveBeenCalledWith("nonexistent");
  });

  it("should handle database errors", async () => {
    const ERROR_MESSAGE = "Database connection failed";
    const mockRepository: UserRepository = {
      existsByName: vi.fn().mockReturnValue(
        Effect.fail(
          new DatabaseError({
            message: ERROR_MESSAGE,
            cause: undefined,
          }),
        ),
      ),
      findById: vi.fn().mockReturnValue(Effect.succeed(null)),
      save: vi
        .fn()
        .mockReturnValue(Effect.succeed({ id: "test-id", name: "test-name" })),
    };

    const layer = Layer.succeed(UserRepositoryService, mockRepository);

    await expect(
      Effect.runPromise(Effect.provide(userNameExists("test"), layer)),
    ).rejects.toThrow(ERROR_MESSAGE);
  });
});
