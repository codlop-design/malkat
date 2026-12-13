import assert from "node:assert/strict";
import { test } from "node:test";

const appUrl = process.env.CSRF_TEST_BASE_URL ?? "http://localhost:3000";
const endpoint = new URL("/api/orders/free", appUrl);

test("free enrollment proxy rejects missing session without clearing cookies", async () => {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Origin: appUrl,
    },
    body: JSON.stringify({ items: [] }),
  });

  assert.equal(response.status, 401);
  assert.equal(response.headers.get("set-cookie"), null);
});

test("free enrollment proxy rejects an invalid XSRF header before forwarding", async () => {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Origin: appUrl,
      Cookie: "malkat-session=test-session; XSRF-TOKEN=expected-token",
      "X-XSRF-TOKEN": "wrong-token",
    },
    body: JSON.stringify({ items: [] }),
  });

  assert.equal(response.status, 419);
  assert.equal(response.headers.get("set-cookie"), null);
});
