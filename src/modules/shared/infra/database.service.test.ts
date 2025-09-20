import { it } from "@effect/vitest";
import { Effect } from "effect";
import { sql } from "kysely";
import { afterAll, beforeAll, describe, expect } from "vitest";
import { createTestDb } from "../../../dev-tools/create-test-db.js";
import {
  DatabaseService,
  DatabaseServiceLive,
  dbQuery,
  type DB,
} from "./database.service.js";

// All tests below use the real DB; no mocking

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
  throw new Error("DATABASE_URL is not set");
}

const buildConnectionString = (dbName: string) => {
  const url = new URL(DATABASE_URL);
  url.pathname = `/${dbName}`;
  return url.toString();
};

describe("Database Service (integration)", () => {
  const testDbName = "database_service_integration_test";
  let tmpDb: DB;

  beforeAll(async () => {
    tmpDb = await createTestDb("database_service_integration_test");
  });
  afterAll(async () => {
    await tmpDb.destroy();
  });

  it.effect("should connect and query real database", () =>
    Effect.gen(function* () {
      const connectionString = buildConnectionString(testDbName);

      const program = Effect.gen(function* () {
        const db = yield* DatabaseService;
        const res = yield* dbQuery("Failed to query database", () =>
          sql<{ value: number }>`select 1 as value`.execute(db),
        );
        return res.rows[0]?.value;
      });

      const result = yield* Effect.provide(
        program,
        DatabaseServiceLive(connectionString),
      );

      expect(result).toBe(1);
    }),
  );
});
