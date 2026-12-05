import { defineConfig } from "vite";

// In development the game runs on Vite (5173); /health is passed to the Bun server on PORT (3000).
export default defineConfig({
  server: {
    port: 5173,
    proxy: {
      "/health": `http://127.0.0.1:${process.env.PORT ?? 3000}`,
    },
  },
});
