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
/**
 * Use Class to define an opaque type.
 * https://www.typeonce.dev/course/effect-beginners-complete-getting-started/effect-schema/define-schema-with-schema-class#define-schema-using-class-and-schema.class
 */
export class UserSchema extends Schema.Class<UserSchema>("User")({
  id: UserId,
  name: UserName,
}) {}

export const decodeUser = Schema.decodeUnknown(UserSchema);
