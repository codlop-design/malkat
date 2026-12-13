import assert from "node:assert/strict";
import { test } from "node:test";

import { apiClient, ensureCsrfCookie } from "../src/lib/apiClient.ts";

test("reuses the current token and retries one mutation after a 419", async () => {
  assert.equal(apiClient.defaults.baseURL, "/auth-api");
  assert.equal(apiClient.defaults.withCredentials, true);
  assert.equal(apiClient.defaults.withXSRFToken, true);

  const originalDocument = globalThis.document;
  const originalFetch = globalThis.fetch;
  const originalAdapter = apiClient.defaults.adapter;
  let csrfRequests = 0;
  let mutationAttempts = 0;

  globalThis.document = { cookie: "" };
  globalThis.fetch = async (input) => {
    assert.equal(String(input), "/sanctum/csrf-cookie");
    csrfRequests += 1;
    globalThis.document.cookie = `XSRF-TOKEN=token-${csrfRequests}`;
    return new Response(null, { status: 204 });
  };

  try {
    await ensureCsrfCookie();
    await ensureCsrfCookie();
    assert.equal(csrfRequests, 1, "a valid cookie should be reused");

    const adapter = async (config) => {
      mutationAttempts += 1;
      return {
        data: { success: mutationAttempts > 1 },
        status: mutationAttempts === 1 ? 419 : 200,
        statusText: mutationAttempts === 1 ? "CSRF expired" : "OK",
        headers: {},
        config,
      };
    };

    const response = await apiClient.post(
      "/orders/free",
      { items: [] },
      { adapter, validateStatus: () => true },
    );

    assert.equal(response.status, 200);
    assert.equal(mutationAttempts, 2, "the request should retry only once");
    assert.equal(csrfRequests, 2, "a 419 should refresh CSRF once");
  } finally {
    globalThis.fetch = originalFetch;
    if (originalDocument === undefined) {
      delete globalThis.document;
    } else {
      globalThis.document = originalDocument;
    }
    apiClient.defaults.adapter = originalAdapter;
  }
});
