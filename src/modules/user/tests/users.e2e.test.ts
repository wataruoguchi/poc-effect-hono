import { Hono } from "hono";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestDb } from "../../../dev-tools/create-test-db.js";
import type { DB } from "../../shared/infra/database.service.js";
import { userHandler } from "../interface/user.handler.js";

describe("Users E2E", () => {
  const TEST_DB_NAME = "users_e2e_test";
  let app: Hono;
  let db: DB;

  const buildConnectionString = (dbName: string) => {
    const base =
      process.env.DATABASE_URL ||
      "postgres://postgres:postgres@localhost:5432/postgres";
    const url = new URL(base);
    url.pathname = `/${dbName}`;
    return url.toString();
  };

  beforeAll(async () => {
    db = await createTestDb(TEST_DB_NAME);
    process.env.DATABASE_URL = buildConnectionString(TEST_DB_NAME);

    app = new Hono();
    app.route("/api", userHandler);
  });

  afterAll(async () => {
    await db.destroy();
  });

  it("POST /api/users -> creates a user", async () => {
    const id = crypto.randomUUID();
    const body = { id, name: "Alice" };

    const res = await app.request("/api/users", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });

    expect(res.status).toBe(201);
    const json = (await res.json()) as { id: string; name: string };
    expect(json).toEqual({ id, name: "Alice" });
  });

  it("GET /api/users/:id -> returns the created user", async () => {
    const id = crypto.randomUUID();
    // create first
    await app.request("/api/users", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id, name: "Bob" }),
    });

    const res = await app.request(`/api/users/${id}`, {
      method: "GET",
    });
    expect(res.status).toBe(200);
    const json = (await res.json()) as { id: string; name: string };
    expect(json).toEqual({ id, name: "Bob" });
  });

  it("GET /api/users/:name/exists -> true for existing id (current behavior)", async () => {
    const id = crypto.randomUUID();
    await app.request("/api/users", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id, name: "Carol" }),
    });

    const res = await app.request(`/api/users/${id}/exists`, { method: "GET" });
    expect(res.status).toBe(200);
    const json = (await res.json()) as { exists: boolean };
    expect(json.exists).toBe(true);
  });

  it("GET /api/users/:name/exists -> false for non-existing id", async () => {
    const res = await app.request(`/api/users/${crypto.randomUUID()}/exists`, {
      method: "GET",
    });
    expect(res.status).toBe(200);
    const json = (await res.json()) as { exists: boolean };
    expect(json.exists).toBe(false);
  });
});
