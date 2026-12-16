/**
 * Cookie on the site's own domain that holds the API access token (Bearer).
 * Readable by JS (browser requests) and by Next on the server (SSR requests).
 */
export const SESSION_COOKIE_NAME = "malkat-token";
