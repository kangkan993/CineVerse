import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("Vercel proxies API paths before the React navigation fallback", async () => {
  process.env.BACKEND_ORIGIN = "https://backend.example";
  const { config } = await import("../vercel.ts");
  assert.deepEqual(config.rewrites, [
    { source: "/api/:path*", destination: "https://backend.example/api/:path*" },
    { source: "/(.*)", destination: "/index.html" },
  ]);
  assert.match(readFileSync(new URL("../index.html", import.meta.url), "utf8"), /id="root"/);
});
