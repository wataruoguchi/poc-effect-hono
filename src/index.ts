import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { userHandler } from "./modules/user/interface/user.handler.js";

const app = new Hono();

app.get("/", (c) => {
  return c.text("Hello Hono!");
});

// Mount user routes
app.route("/api", userHandler);

serve(
  {
    fetch: app.fetch,
    port: 3000,
  },
  (info) => {
    console.log(`Server is running on http://localhost:${info.port}`);
  },
);
