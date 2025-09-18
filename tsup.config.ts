import { defineConfig } from "tsup";

export default defineConfig([
  {
    entry: ["src/index.ts"],
    format: ["cjs"],
    dts: false,
    sourcemap: true, // TODO: Send it to Sentry
    clean: true,
  },
]);
