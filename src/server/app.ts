import { Hono } from "hono";

// The server's own routes: only /health, which answers once the app can serve. There is no API;
// main.ts adds the built game from dist/.
export function createApp(): Hono {
  const app = new Hono();
  app.get("/health", (c) => c.text("ok"));
  return app;
}
