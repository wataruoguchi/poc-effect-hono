import { it } from "@effect/vitest";
import { Effect, Layer, Schema } from "effect";
import { describe, expect, vi } from "vitest";
import { DatabaseError } from "../../shared/infra/database.service.js";
import { UserSchema } from "../domain/user.domain.js";
import {
  UserRepositoryService,
  type UserRepository,
} from "../domain/user.repository.js";
import { createUser, getUserById } from "./user.app.js";

describe("User Application", () => {
  it.effect("getUserById should return user when found", () =>
    Effect.gen(function* () {
      const user = Schema.decodeUnknownSync(UserSchema)({
        id: crypto.randomUUID(),
        name: "Alice",
      });
      const repo: UserRepository = {
        existsByName: vi.fn().mockReturnValue(Effect.succeed(true)),
        findById: vi.fn().mockReturnValue(Effect.succeed(user)),
        save: vi.fn().mockReturnValue(Effect.succeed(user)),
      };
      const layer = Layer.succeed(UserRepositoryService, repo);

      const result = yield* Effect.provide(getUserById(user.id), layer);
      expect(result).toEqual(user);
      expect(repo.findById).toHaveBeenCalledWith(user.id);
    }),
  );

  it.effect("getUserById should return null when not found", () =>
    Effect.gen(function* () {
      const repo: UserRepository = {
        existsByName: vi.fn().mockReturnValue(Effect.succeed(false)),
        findById: vi.fn().mockReturnValue(Effect.succeed(null)),
        save: vi.fn().mockReturnValue(
          Effect.succeed(
            Schema.decodeUnknownSync(UserSchema)({
              id: crypto.randomUUID(),
              name: "yo",
            }),
          ),
        ),
      };
      const layer = Layer.succeed(UserRepositoryService, repo);

      const id = crypto.randomUUID();
      const result = yield* Effect.provide(getUserById(id), layer);
      expect(result).toBeNull();
      expect(repo.findById).toHaveBeenCalledWith(id);
    }),
  );

  it.effect("createUser should validate input and save", () =>
    Effect.gen(function* () {
      const id = crypto.randomUUID();
      const input = { id, name: "Bob" };
      const validUser = Schema.decodeUnknownSync(UserSchema)(input);
      const repo: UserRepository = {
        existsByName: vi.fn().mockReturnValue(Effect.succeed(false)),
        findById: vi.fn().mockReturnValue(Effect.succeed(null)),
        save: vi.fn().mockReturnValue(Effect.succeed(validUser)),
      };
      const layer = Layer.succeed(UserRepositoryService, repo);

      const result = yield* Effect.provide(createUser(input), layer);
      expect(result).toEqual(validUser);
      expect(repo.save).toHaveBeenCalled();
    }),
  );

  it.effect("createUser should surface DB errors", () =>
    Effect.gen(function* () {
      const id = crypto.randomUUID();
      const input = { id, name: "Carol" };
      const repo: UserRepository = {
        existsByName: vi.fn().mockReturnValue(Effect.succeed(false)),
        findById: vi.fn().mockReturnValue(Effect.succeed(null)),
        save: vi
          .fn()
          .mockReturnValue(
            Effect.fail(
              new DatabaseError({ message: "db error", cause: undefined }),
            ),
          ),
      };
      const layer = Layer.succeed(UserRepositoryService, repo);

      const result = yield* Effect.either(
        Effect.provide(createUser(input), layer),
      );
      expect(result._tag).toBe("Left");
      if (result._tag === "Left") {
        expect(result.left.message).toBe("db error");
      }
    }),
  );
});
