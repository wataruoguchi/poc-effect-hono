import dotenv from "dotenv";
import { defineConfig } from "vitest/config";

dotenv.config({ path: ".env.ignored.development" });

export default defineConfig({
  test: {
    globals: true,
    environment: "node",
    env: {
      AUTH0_DOMAIN: "test.auth0.com",
      AUTH0_CLIENT_MANAGEMENT_ID: "test-management-client-id",
      AUTH0_CLIENT_MANAGEMENT_SECRET: "test-management-client-secret",
      AUTH0_CLIENT_ID: "test-client-id",
      AUTH0_CONNECTION_ID: "test-connection-id",
    },
    coverage: {
      exclude: [
        "database/**/*",
        "src/dev-tools/**/*",
        ".config/**/*",
        "*.config.ts",
        "src/index.ts",
        "src/global.d.ts",
      ],
    },
  },
});
