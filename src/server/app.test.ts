import { expect, test } from "bun:test";
import { createApp } from "./app";

test("health answers ok", async () => {
  const res = await createApp().request("/health");
  expect(res.status).toBe(200);
  expect(await res.text()).toBe("ok");
});

test("there is no API", async () => {
  expect((await createApp().request("/api/events/count")).status).toBe(404);
});
