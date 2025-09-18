import { Effect, Layer } from "effect";
import { Hono } from "hono";
import { DatabaseServiceLive } from "../../shared/infra/database.service.js";
import { userNameExists } from "../domain/user.domain.js";
import { UserRepositoryLive } from "../infra/user.repository.impl.js";

const app = new Hono();

// Check if username exists endpoint
app.get("/users/:name/exists", async (c) => {
  const name = c.req.param("name");

  const program = Effect.gen(function* () {
    const exists = yield* userNameExists(name);
    return { exists, name };
  });

  const layers = Layer.provide(
    UserRepositoryLive,
    DatabaseServiceLive(
      process.env.DATABASE_URL ||
        "postgres://postgres:postgres@localhost:5432/postgres",
    ),
  );

  const result = await Effect.runPromise(Effect.provide(program, layers));

  return c.json(result);
});

export { app as userHandler };
