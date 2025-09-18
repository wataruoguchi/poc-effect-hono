import { Effect, Layer } from "effect";
import { DatabaseServiceLive } from "../../shared/infra/database.service.js";
import { userNameExists } from "../domain/user.domain.js";
import { UserRepositoryLive } from "../infra/user.repository.impl.js";

// Example application service that uses the domain service
export const checkUserNameExists = (userName: string) =>
  userNameExists(userName);

// Example of how to run the effect with all dependencies
export const runWithDependencies = (userName: string) =>
  Effect.provide(
    checkUserNameExists(userName),
    Layer.mergeAll(
      UserRepositoryLive,
      DatabaseServiceLive(
        process.env.DATABASE_URL ||
          "postgres://postgres:postgres@localhost:5432/postgres",
      ),
    ),
  );

// Example usage in a test or application
export const exampleUsage = () =>
  Effect.gen(function* () {
    const exists = yield* runWithDependencies("john_doe");
    console.log(`User name exists: ${exists}`);
    return exists;
  });
