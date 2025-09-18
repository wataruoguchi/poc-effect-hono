# User Module - DDD with Effect TS

This module demonstrates Domain-Driven Design (DDD) patterns using Effect TS, following functional programming principles with proper separation of concerns.

## Architecture

```
src/modules/user/
├── domain/           # Pure domain logic
│   ├── user.domain.ts      # Domain entities and services
│   ├── user.repository.ts  # Repository interface (domain contract)
│   └── user.domain.test.ts # Domain tests
├── application/      # Application services
│   └── user.app.ts        # Application layer orchestration
└── infra/           # Infrastructure implementations
    └── user.repository.impl.ts # Repository implementation
```

## Key Features

### 1. Domain Service with Effect TS
The `userNameExists` domain service demonstrates how to:
- Express database operations as pure functions
- Use Effect's dependency injection system
- Maintain testability without mocking modules
- Follow functional programming principles

```typescript
export const userNameExists = (
  userName: typeof UserName.Type,
): Effect.Effect<boolean, DatabaseError, UserRepositoryService> => {
  return Effect.gen(function* () {
    const userRepository = yield* UserRepositoryService;
    return yield* userRepository.existsByName(userName);
  });
};
```

### 2. Repository Pattern
- **Interface in Domain**: Pure contract without implementation details
- **Implementation in Infrastructure**: Uses Kysely for type-safe database operations
- **Dependency Injection**: Uses Effect's Context system for clean separation

### 3. Testing Strategy
- Domain services are tested with mock repositories
- No need to expose modules just for testing
- Tests focus on business logic, not infrastructure details

## Usage

### Running the Domain Service
```typescript
import { runWithDependencies } from "./application/user.app.js";

const result = await Effect.runPromise(
  runWithDependencies("john_doe")
);
```

### Testing
```bash
npm test
```

The tests demonstrate how to test domain services without database dependencies, using Effect's Layer system for dependency injection.

## Benefits

1. **Testability**: Domain logic can be tested in isolation
2. **Type Safety**: Full TypeScript support with Kysely
3. **Functional**: Pure functions with explicit error handling
4. **DDD Compliant**: Clear separation between domain, application, and infrastructure
5. **Effect Integration**: Leverages Effect's powerful dependency injection and error handling
