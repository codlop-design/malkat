import assert from "node:assert/strict";
import { test } from "node:test";

import { shouldForwardSetCookie } from "../src/lib/cookieForwarding.ts";

const options = {
  protectedCookieNames: ["malkat-session", "XSRF-TOKEN"],
  allowProtectedCookieDeletion: false,
};

test("backend errors cannot delete the session cookie", () => {
  assert.equal(
    shouldForwardSetCookie("malkat-session=; Max-Age=0; Path=/", options),
    false,
  );
});

test("backend errors cannot delete the CSRF cookie", () => {
  assert.equal(
    shouldForwardSetCookie(
      "XSRF-TOKEN=; Expires=Thu, 01 Jan 1970 00:00:00 GMT; Path=/",
      options,
    ),
    false,
  );
});

test("auth failures cannot replace either protected cookie", () => {
  assert.equal(
    shouldForwardSetCookie("malkat-session=anonymous-session; Path=/", {
      ...options,
      authRejected: true,
    }),
    false,
  );
  assert.equal(
    shouldForwardSetCookie("XSRF-TOKEN=rotated-token; Path=/", {
      ...options,
      authRejected: true,
    }),
    false,
  );
});

test("session and CSRF cookie rotations are forwarded", () => {
  assert.equal(
    shouldForwardSetCookie(
      "malkat-session=rotated-session; Path=/; HttpOnly",
      options,
    ),
    true,
  );
  assert.equal(
    shouldForwardSetCookie("XSRF-TOKEN=rotated-token; Path=/", options),
    true,
  );
});

test("only explicit logout may forward protected-cookie deletions", () => {
  assert.equal(
    shouldForwardSetCookie("malkat-session=; Max-Age=0; Path=/", {
      ...options,
      allowProtectedCookieDeletion: true,
    }),
    true,
  );
});
