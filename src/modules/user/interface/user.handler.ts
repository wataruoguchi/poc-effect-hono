import { Effect, Layer } from "effect";
import { Hono } from "hono";
import { DatabaseServiceLive } from "../../shared/infra/database.service.js";
import { createUser, getUserById } from "../application/user.app.js";
import { UserRepositoryLive } from "../infra/user.repository.impl.js";

const app = new Hono();
const layers = Layer.provide(
  UserRepositoryLive,
  DatabaseServiceLive(
    process.env.DATABASE_URL ||
      "postgres://postgres:postgres@localhost:5432/postgres",
  ),
);

// Check if username exists endpoint
app.get("/users/:name/exists", async (c) => {
  const name = c.req.param("name");

  const program = Effect.gen(function* () {
    const exists = yield* getUserById(name);
    return { exists: exists !== null };
  });
  const result = await Effect.runPromise(Effect.provide(program, layers));
  return c.json(result);
});

// Get user by id
app.get("/users/:id", async (c) => {
  const id = c.req.param("id");

  const program = getUserById(id);
  const result = await Effect.runPromise(Effect.provide(program, layers));
  return c.json(result);
});

// Create user
app.post("/users", async (c) => {
  const body = await c.req.json();

  const program = createUser(body);
  const result = await Effect.runPromise(Effect.provide(program, layers));
  return c.json(result, 201);
});

export { app as userHandler };
