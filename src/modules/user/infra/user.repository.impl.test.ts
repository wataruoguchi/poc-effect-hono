import { Effect, Layer, Schema } from "effect";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestDb } from "../../../dev-tools/create-test-db.js";
import {
  DatabaseService,
  type DB,
} from "../../shared/infra/database.service.js";
import { UserSchema } from "../domain/user.domain.js";
import {
  UserRepositoryService,
  type UserRepository,
} from "../domain/user.repository.js";
import { UserRepositoryLive } from "./user.repository.impl.js";

describe("User Repository Implementation (integration)", () => {
  let db: DB;
  let repository: UserRepository;

  const getRepository = Effect.gen(function* () {
    const repo = yield* UserRepositoryService;
    return repo;
  });

  beforeAll(async () => {
    db = await createTestDb("user_repository_impl_test");
    const layer = Layer.provide(
      UserRepositoryLive,
      Layer.succeed(DatabaseService, db),
    );
    repository = await Effect.runPromise(Effect.provide(getRepository, layer));
  });

  afterAll(async () => {
    await db.destroy();
  });

  it("should save and find user", async () => {
    const id = crypto.randomUUID();
    const user = Schema.decodeUnknownSync(UserSchema)({
      id,
      name: "test-name",
    });

    const saved = await Effect.runPromise(repository.save(user));
    expect(saved).toEqual({ id, name: "test-name" });

    const found = await Effect.runPromise(repository.findById(id));
    expect(found).toEqual({ id, name: "test-name" });
  });

  it("should report existence by name", async () => {
    const exists = await Effect.runPromise(
      repository.existsByName("test-name"),
    );
    expect(exists).toBe(true);
  });
});
