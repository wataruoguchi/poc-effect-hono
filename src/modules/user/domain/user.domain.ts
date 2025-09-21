import { Data, Schema } from "effect";

export class ParseError extends Data.TaggedError("ParseError")<{
  message: string;
  cause: unknown;
}> {}

// Utils
const withMin2 = <R>(s: Schema.Schema<string, string, R>) =>
  s.pipe(
    Schema.minLength(2, { message: () => "must be at least 2 characters" }),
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
  withMin2,
  withMax256,
  Schema.brand("UserName"),
);

// Entities
export const UserSchema = Schema.Struct({
  id: UserId,
  name: UserName,
});
export type User = Schema.Schema.Type<typeof UserSchema>;
export const decodeUser = Schema.decodeUnknown(UserSchema);
