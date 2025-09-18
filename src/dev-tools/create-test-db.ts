import { Effect } from "effect";
import { Kysely, Migrator, PostgresDialect, sql } from "kysely";
import type { DB as Schema } from "kysely-codegen";
import { Pool } from "pg";
import { DatabaseError } from "../modules/shared/infra/database.service.js";
import { ESMFileMigrationProvider } from "./ESMFileMigrationProvider.js";

const createDbFromEnv = (): Kysely<Schema> =>
  new Kysely<Schema>({
    dialect: new PostgresDialect({
      // Reads connection details from env (including PGDATABASE)
      pool: new Pool(),
    }),
  });

const switchPgDatabaseEnv = (dbName: string) =>
  Effect.acquireRelease(
    Effect.sync(() => {
      const prev = process.env.PGDATABASE;
      process.env.PGDATABASE = dbName;
      return prev;
    }),
    (prev) =>
      Effect.sync(() => {
        if (prev) process.env.PGDATABASE = prev;
        else delete process.env.PGDATABASE;
      }),
  );

const acquireDbConnectionFromEnv = Effect.acquireRelease(
  Effect.sync(() => createDbFromEnv()),
  (db: Kysely<Schema>) =>
    Effect.ignore(
      Effect.tryPromise({
        try: () => db.destroy(),
        catch: () => new Error("ignore"),
      }),
    ),
);

export type TestDb = Kysely<Schema>;
export async function createTestDb(name: string): Promise<Kysely<Schema>> {
  const program = Effect.scoped(
    // Connect to the default database
    acquireDbConnectionFromEnv.pipe(
      Effect.tap((db) =>
        // Drop and create the fresh database using the default connection
        Effect.all(
          [
            dbQuery("Failed to drop database", () =>
              sql`DROP DATABASE IF EXISTS ${sql.id(name)}`.execute(db),
            ),
            dbQuery("Failed to create database", () =>
              sql`CREATE DATABASE ${sql.id(name)}`.execute(db),
            ),
          ],
          { concurrency: 1 },
        ),
      ),
      // Switch PGDATABASE to the newly created DB for the remainder
      Effect.flatMap(() =>
        switchPgDatabaseEnv(name).pipe(
          Effect.flatMap(() =>
            Effect.gen(function* () {
              // Create connection to the test database
              const testDb = createDbFromEnv();

              // Run migrations on the test DB
              const migrator = new Migrator({
                db: testDb,
                provider: new ESMFileMigrationProvider(),
              });

              const { error, results } = yield* Effect.tryPromise({
                try: () => migrator.migrateToLatest(),
                catch: (e) => new Error(String(e)),
              });

              // If any migration failed, surface the error
              if (error) {
                return yield* Effect.fail(
                  new Error(`Migration failed: ${error}`),
                );
              }

              // Optional: surface individual migration errors as an Effect failure
              if (results?.some((r) => r.status === "Error")) {
                return yield* Effect.fail(
                  new Error("One or more migrations reported an error"),
                );
              }

              // Return the live test DB; caller is responsible for destroy()
              return testDb as Kysely<Schema>;
            }),
          ),
        ),
      ),
    ),
  );

  return await Effect.runPromise(program);
}

// Helper to run a DB promise and map errors into DatabaseError
function dbQuery<A>(message: string, run: () => Promise<A>) {
  return Effect.tryPromise({
    try: run,
    catch: (error) => new DatabaseError({ message, cause: error }),
  });
}
