import { Context, type Effect } from "effect";
import type { DatabaseError } from "../../shared/infra/database.service.js";
import type { ParseError, UserSchema } from "./user.domain.js";

// Repository interface - pure domain contract
export interface UserRepository {
  readonly existsByName: (
    name: string,
  ) => Effect.Effect<boolean, DatabaseError, never>;
  readonly findById: (
    id: string,
  ) => Effect.Effect<UserSchema | null, DatabaseError | ParseError, never>;
  readonly save: (
    user: UserSchema,
  ) => Effect.Effect<UserSchema, DatabaseError | ParseError, never>;
}

// Repository service tag
export class UserRepositoryService extends Context.Tag("UserRepositoryService")<
  UserRepositoryService,
  UserRepository
>() {}
