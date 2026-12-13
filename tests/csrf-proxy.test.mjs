import assert from "node:assert/strict";
import { test } from "node:test";

const appUrl = process.env.CSRF_TEST_BASE_URL ?? "http://localhost:3000";

test("same-origin Sanctum proxy sets both session and XSRF cookies", async () => {
  const response = await fetch(
    new URL("/sanctum/csrf-cookie", appUrl),
    {
      method: "GET",
      headers: {
        Accept: "application/json",
        "X-Requested-With": "XMLHttpRequest",
      },
      signal: AbortSignal.timeout(8000),
    },
  );

  assert.equal(response.status, 204);

  const setCookies = response.headers.getSetCookie();
  const cookieNames = new Set(
    setCookies.map((cookie) => cookie.slice(0, cookie.indexOf("="))),
  );

  assert.ok(
    cookieNames.has("XSRF-TOKEN"),
    `Expected XSRF-TOKEN cookie; received: ${[...cookieNames].join(", ")}`,
  );
  assert.ok(
    cookieNames.has("malkat-session"),
    `Expected malkat-session cookie; received: ${[...cookieNames].join(", ")}`,
  );
});

test("auth API proxy does not replace protected cookies on auth failure", async () => {
  const response = await fetch(
    new URL("/auth-api/v2/auth/user", appUrl),
    {
      headers: {
        Accept: "application/json",
        Origin: appUrl,
        Cookie: "malkat-session=invalid-test-session; XSRF-TOKEN=invalid-test-token",
        "X-XSRF-TOKEN": "invalid-test-token",
      },
      signal: AbortSignal.timeout(8000),
    },
  );

  assert.ok(
    response.status === 401 || response.status === 419,
    `Expected auth rejection, received ${response.status}`,
  );

  const protectedCookieUpdates = response.headers
    .getSetCookie()
    .filter((cookie) =>
      /^(?:malkat-session|XSRF-TOKEN)=/i.test(cookie),
    );

  assert.deepEqual(protectedCookieUpdates, []);
});
