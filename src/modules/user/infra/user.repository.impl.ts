import { Effect, Layer, Schema } from "effect";
import {
  DatabaseError,
  DatabaseService,
  type DB,
} from "../../shared/infra/database.service.js";
import { ParseError, UserSchema, type User } from "../domain/user.domain.js";
import {
  UserRepositoryService,
  type UserRepository,
} from "../domain/user.repository.js";

// Layer that provides the UserRepository implementation
export const UserRepositoryLive = Layer.effect(
  UserRepositoryService,
  Effect.map(DatabaseService, UserRepositoryImpl),
);

// Implementation of UserRepository using Kysely
function UserRepositoryImpl(db: DB): UserRepository {
  return {
    existsByName: (name: string) =>
      dbQuery("Failed to check if user exists", () =>
        db
          .selectFrom("profile")
          .select("id")
          .where("name", "=", name)
          .executeTakeFirst(),
      ).pipe(Effect.map((result) => result !== undefined)),
    findById: (id: string) =>
      dbQuery("Failed to find user by id", () =>
        db
          .selectFrom("profile")
          .selectAll()
          .where("id", "=", id)
          .executeTakeFirst(),
      ).pipe(
        Effect.flatMap((result) =>
          result ? decodeUser(result) : Effect.succeed<null>(null),
        ),
      ),
    save: (user: User) =>
      dbQuery("Failed to save user", () =>
        db
          .insertInto("profile")
          .values({
            id: user.id,
            name: user.name,
          })
          .returningAll()
          .executeTakeFirstOrThrow(),
      ).pipe(Effect.flatMap(decodeUser)),
  };
}

// Helper to decode user
function decodeUser(value: unknown) {
  return Schema.decodeUnknown(UserSchema)(value).pipe(
    Effect.mapError(
      (error) =>
        new ParseError({ message: "Failed to decode user", cause: error }),
    ),
  );
}

// Helper to run a DB promise and map errors into DatabaseError
function dbQuery<A>(message: string, run: () => Promise<A>) {
  return Effect.tryPromise({
    try: run,
    catch: (error) => new DatabaseError({ message, cause: error }),
  });
}
