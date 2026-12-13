type CookieForwardingOptions = {
  protectedCookieNames: readonly string[];
  allowProtectedCookieDeletion: boolean;
  authRejected?: boolean;
};

function isDeletionCookie(setCookie: string): boolean {
  const separatorIndex = setCookie.indexOf("=");
  if (separatorIndex < 0) {
    return false;
  }

  const rawValue = setCookie
    .slice(separatorIndex + 1)
    .split(";", 1)[0]
    .trim();
  const value = rawValue.replace(/^"(.*)"$/, "$1");

  if (!value) {
    return true;
  }

  const maxAge = setCookie.match(/(?:^|;)\s*max-age\s*=\s*(-?\d+)/i);
  if (maxAge && Number(maxAge[1]) <= 0) {
    return true;
  }

  const expires = setCookie.match(/(?:^|;)\s*expires\s*=\s*([^;]+)/i)?.[1];
  if (expires) {
    const expiresAt = Date.parse(expires);
    if (Number.isFinite(expiresAt) && expiresAt <= Date.now()) {
      return true;
    }
  }

  return false;
}

/** Prevent backend error responses from clearing auth cookies outside logout. */
export function shouldForwardSetCookie(
  setCookie: string,
  {
    protectedCookieNames,
    allowProtectedCookieDeletion,
    authRejected = false,
  }: CookieForwardingOptions,
): boolean {
  const separatorIndex = setCookie.indexOf("=");
  if (separatorIndex < 0) {
    return true;
  }

  const cookieName = setCookie.slice(0, separatorIndex).trim();
  if (
    !protectedCookieNames.includes(cookieName) ||
    allowProtectedCookieDeletion
  ) {
    return true;
  }

  // Laravel may return a replacement anonymous session cookie with 401/419.
  // Keep the current session/XSRF pair until logout or an explicit CSRF refresh.
  if (authRejected) {
    return false;
  }

  return !isDeletionCookie(setCookie);
}
