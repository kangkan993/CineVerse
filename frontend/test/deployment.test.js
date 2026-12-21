import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("Vercel proxies API paths before the React navigation fallback", () => {
  const config = JSON.parse(readFileSync(new URL("../vercel.json", import.meta.url), "utf8"));
  assert.deepEqual(config.rewrites, [
    { source: "/api/:path*", destination: "https://cineverse-backend-seven.vercel.app/api/:path*" },
    { source: "/(.*)", destination: "/index.html" },
  ]);
  assert.match(readFileSync(new URL("../index.html", import.meta.url), "utf8"), /id="root"/);
});
