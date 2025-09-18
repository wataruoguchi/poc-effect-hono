import { Effect, Layer } from "effect";
import { describe, expect, it, vi } from "vitest";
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
  it("should return true when user name exists", async () => {
    const mockRepository = createMockRepository(true);
    const layer = Layer.succeed(UserRepositoryService, mockRepository);

    const result = await Effect.runPromise(
      Effect.provide(userNameExists("existing_user"), layer),
    );

    expect(result).toBe(true);
    expect(mockRepository.existsByName).toHaveBeenCalledWith("existing_user");
  });

  it("should return false when user name does not exist", async () => {
    const mockRepository = createMockRepository(false);
    const layer = Layer.succeed(UserRepositoryService, mockRepository);

    const result = await Effect.runPromise(
      Effect.provide(userNameExists("non_existing_user"), layer),
    );

    expect(result).toBe(false);
    expect(mockRepository.existsByName).toHaveBeenCalledWith(
      "non_existing_user",
    );
  });
});
