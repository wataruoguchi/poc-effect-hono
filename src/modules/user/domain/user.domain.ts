import { Data, Effect, Schema } from "effect";
import type { DatabaseError } from "../../shared/infra/database.service.js";
import { UserRepositoryService } from "./user.repository.js";

export class ParseError extends Data.TaggedError("ParseError")<{
  message: string;
  cause: unknown;
}> {}

// Utils
const withMin3 = <R>(s: Schema.Schema<string, string, R>) =>
  s.pipe(
    Schema.minLength(3, { message: () => "must be at least 3 characters" }),
  );
const withMax256 = <R>(s: Schema.Schema<string, string, R>) =>
  s.pipe(
    Schema.maxLength(256, {
      message: () => "must be less than 256 characters",
    }),
  );

// Value Objects
const UserId = Schema.UUID.pipe(Schema.brand("UserId"));
const UserName = Schema.String.pipe(
  withMin3,
  withMax256,
  Schema.brand("UserName"),
);

// Entities
export const UserSchema = Schema.Struct({
  id: UserId,
  name: UserName,
});
export type User = Schema.Schema.Type<typeof UserSchema>;

// Example usage (commented out for production)
// const user = Schema.decodeUnknown(User)({
//   id: "123",
//   name: "John Doe",
// });
// console.log(user);

// Domain Services
export const userNameExists = (
  userName: string,
): Effect.Effect<boolean, DatabaseError, UserRepositoryService> => {
  return Effect.gen(function* () {
    const userRepository = yield* UserRepositoryService;
    return yield* userRepository.existsByName(userName);
  });
};
