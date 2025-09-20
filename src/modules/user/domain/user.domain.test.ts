import { it } from "@effect/vitest";
import { Effect, Layer } from "effect";
import { describe, expect, vi } from "vitest";
import { userNameExists } from "./user.domain.js";
import {
  UserRepositoryService,
  type UserRepository,
} from "./user.repository.js";

// Mock repository for testing
const createMockRepository = (existsByNameResult: boolean): UserRepository => ({
  existsByName: vi.fn().mockReturnValue(Effect.succeed(existsByNameResult)),
  findById: vi.fn().mockReturnValue(Effect.succeed(null)),
  save: vi
    .fn()
    .mockReturnValue(Effect.succeed({ id: "test-id", name: "test-name" })),
});

describe("userNameExists domain service", () => {
  it.effect("should return true when user name exists", () =>
    Effect.gen(function* () {
      const mockRepository = createMockRepository(true);
      const layer = Layer.succeed(UserRepositoryService, mockRepository);

      const result = yield* Effect.provide(
        userNameExists("existing_user"),
        layer,
      );
      expect(result).toBe(true);
      expect(mockRepository.existsByName).toHaveBeenCalledWith("existing_user");
    }),
  );

  it.effect("should return false when user name does not exist", () =>
    Effect.gen(function* () {
      const mockRepository = createMockRepository(false);
      const layer = Layer.succeed(UserRepositoryService, mockRepository);

      const result = yield* Effect.provide(
        userNameExists("non_existing_user"),
        layer,
      );
      expect(result).toBe(false);
      expect(mockRepository.existsByName).toHaveBeenCalledWith(
        "non_existing_user",
      );
    }),
  );
});
