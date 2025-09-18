import { Context, type Effect } from "effect";
import type { DatabaseError } from "../../shared/infra/database.service.js";
import type { ParseError, User } from "./user.domain.js";

// Repository interface - pure domain contract
export interface UserRepository {
  readonly existsByName: (
    name: string,
  ) => Effect.Effect<boolean, DatabaseError, never>;
  readonly findById: (
    id: string,
  ) => Effect.Effect<User | null, DatabaseError | ParseError, never>;
  readonly save: (
    user: User,
  ) => Effect.Effect<User, DatabaseError | ParseError, never>;
}

// Repository service tag
export class UserRepositoryService extends Context.Tag("UserRepositoryService")<
  UserRepositoryService,
  UserRepository
>() {}
