import { Effect, Schema } from "effect";
import { UserSchema } from "../domain/user.domain.js";
import { UserRepositoryService } from "../domain/user.repository.js";

export const getUserById = (id: string) =>
  Effect.gen(function* () {
    const repo = yield* UserRepositoryService;
    return yield* repo.findById(id);
  });

export const createUser = (input: unknown) =>
  Effect.gen(function* () {
    const repo = yield* UserRepositoryService;
    const user = yield* Schema.decodeUnknown(UserSchema)(input);
    return yield* repo.save(user);
  });
