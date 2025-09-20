import { it } from "@effect/vitest";
import { Effect, Layer } from "effect";
import { describe, expect, vi } from "vitest";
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
  it.effect("should check if username exists with dependencies", () =>
    Effect.gen(function* () {
      const mockRepository = createMockRepository(true);
      const layer = Layer.succeed(UserRepositoryService, mockRepository);

      const result = yield* Effect.provide(userNameExists("john_doe"), layer);
      expect(result).toBe(true);
      expect(mockRepository.existsByName).toHaveBeenCalledWith("john_doe");
    }),
  );

  it.effect("should return false when username does not exist", () =>
    Effect.gen(function* () {
      const mockRepository = createMockRepository(false);
      const layer = Layer.succeed(UserRepositoryService, mockRepository);

      const result = yield* Effect.provide(
        userNameExists("nonexistent"),
        layer,
      );
      expect(result).toBe(false);
      expect(mockRepository.existsByName).toHaveBeenCalledWith("nonexistent");
    }),
  );

  it.effect("should handle database errors", () =>
    Effect.gen(function* () {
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
          .mockReturnValue(
            Effect.succeed({ id: "test-id", name: "test-name" }),
          ),
      };

      const layer = Layer.succeed(UserRepositoryService, mockRepository);

      const program = Effect.provide(userNameExists("test"), layer);
      const result = yield* Effect.either(program);
      expect(result._tag).toBe("Left");
      if (result._tag === "Left") {
        expect(result.left.message).toBe(ERROR_MESSAGE);
      }
    }),
  );
});
