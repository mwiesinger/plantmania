import { serveStatic } from "hono/bun";
import { createApp } from "./app";

// Production mode: one process serves the built game from dist/ and /health.
const port = Number(process.env.PORT ?? 3000);
const app = createApp();
app.use("/*", serveStatic({ root: "./dist" }));
app.get("*", serveStatic({ path: "./dist/index.html" }));

Bun.serve({ port, hostname: "127.0.0.1", fetch: app.fetch });
console.log(`App on http://127.0.0.1:${port}`);
