import { SESSION_COOKIE_NAME } from "@/src/features/auth/constants";

const MAX_AGE_SECONDS = 60 * 60 * 24 * 30;

function pickString(value: unknown): string | null {
  return typeof value === "string" && value.length > 0 ? value : null;
}

/** Finds the access token in a login/verify-otp response body. */
export function extractAuthToken(body: unknown): string | null {
  if (!body || typeof body !== "object") return null;

  const root = body as Record<string, unknown>;
  const inner =
    root.data && typeof root.data === "object"
      ? (root.data as Record<string, unknown>)
      : {};

  for (const source of [inner, root]) {
    const token =
      pickString(source.token) ??
      pickString(source.access_token) ??
      pickString(source.plain_text_token) ??
      pickString(source.accessToken);
    if (token) return token;
  }

  return null;
}

export function parseTokenFromCookieHeader(cookieHeader: string): string | null {
  const match = cookieHeader.match(
    new RegExp(`(?:^|;\\s*)${SESSION_COOKIE_NAME}=([^;]*)`),
  );
  if (!match?.[1]) return null;

  try {
    return decodeURIComponent(match[1]) || null;
  } catch {
    return match[1] || null;
  }
}

/** Browser only. */
export function readClientToken(): string | null {
  if (typeof document === "undefined") return null;
  return parseTokenFromCookieHeader(document.cookie);
}

/** Browser only. */
export function storeClientToken(token: string): void {
  if (typeof document === "undefined") return;
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; Max-Age=${MAX_AGE_SECONDS}; SameSite=Lax${secure}`;
}

/** Browser only. */
export function clearClientToken(): void {
  if (typeof document === "undefined") return;
  document.cookie = `${SESSION_COOKIE_NAME}=; Path=/; Max-Age=0; SameSite=Lax`;
}
