import { Context, Data, Effect, Layer } from "effect";
import { Kysely, PostgresDialect } from "kysely";
import type { DB as Database } from "kysely-codegen";
import { Pool } from "pg";

export type DB = Kysely<Database>;

// Database service tag
export class DatabaseService extends Context.Tag("DatabaseService")<
  DatabaseService,
  DB
>() {}

// Database errors
export class DatabaseError extends Data.TaggedError("DatabaseError")<{
  message: string;
  cause: unknown;
}> {}

// Create database connection
const createDatabase = (
  connectionString: string,
): Effect.Effect<DB, DatabaseError> =>
  Effect.try({
    try: () => {
      return new Kysely<Database>({
        dialect: new PostgresDialect({
          pool: new Pool({
            connectionString,
            max: 10,
            idleTimeoutMillis: 30000,
            connectionTimeoutMillis: 2000,
          }),
        }),
      });
    },
    catch: (error) =>
      new DatabaseError({
        message: "Failed to create database connection",
        cause: error,
      }),
  });

// Database service layer
export const DatabaseServiceLive = (connectionString: string) =>
  Layer.scoped(
    DatabaseService,
    Effect.scoped(
      Effect.gen(function* () {
        const db = yield* createDatabase(connectionString);
        yield* Effect.addFinalizer(() =>
          Effect.ignore(
            Effect.tryPromise({
              try: () => db.destroy(),
              catch: (error) =>
                new DatabaseError({
                  message: "Failed to close database connection",
                  cause: error,
                }),
            }),
          ),
        );
        return db;
      }),
    ),
  );
