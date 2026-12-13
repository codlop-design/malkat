"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";

import {
  clearSessionCookie,
  fetchCurrentUser,
  logout,
} from "@/src/features/auth/session.client";
import type { AuthUser } from "@/src/features/auth/types";
import { isProtectedPath } from "@/src/features/auth/routes";

type AuthContextValue = {
  user: AuthUser | null;
  isAuthReady: boolean;
  isAuthTransitioning: boolean;
  isAuthenticated: boolean;
  setUser: (user: AuthUser | null) => void;
  refreshUser: () => Promise<AuthUser | null>;
  beginAuthTransition: () => void;
  endAuthTransition: () => void;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

type AuthProviderProps = {
  children: ReactNode;
  initialUser: AuthUser | null;
  hasSessionCookie: boolean;
};

export function AuthProvider({
  children,
  initialUser,
  hasSessionCookie,
}: AuthProviderProps) {
  const pathname = usePathname();
  const [clientUser, setClientUser] = useState<AuthUser | null | undefined>(
    undefined,
  );
  // Ready only when the server already sent the user; otherwise wait for client fetch.
  const [isAuthReady, setIsAuthReady] = useState(initialUser !== null);
  const [isAuthTransitioning, setIsAuthTransitioning] = useState(false);

  const user = clientUser !== undefined ? clientUser : (initialUser ?? null);

  const beginAuthTransition = useCallback(() => {
    setIsAuthTransitioning(true);
  }, []);

  const endAuthTransition = useCallback(() => {
    setIsAuthTransitioning(false);
  }, []);

  const setUser = useCallback((next: AuthUser | null) => {
    setClientUser(next);
    setIsAuthReady(true);
  }, []);

  const refreshUser = useCallback(async () => {
    const current = await fetchCurrentUser();
    setClientUser(current);
    setIsAuthReady(true);
    return current;
  }, []);

  const logoutUser = useCallback(async () => {
    try {
      await logout();
    } catch (error) {
      console.error("Unable to end the server session:", error);
    } finally {
      await clearSessionCookie();
      setClientUser(null);
      setIsAuthReady(true);
      setIsAuthTransitioning(false);
    }
  }, []);

  useEffect(() => {
    // Keep the current browser auth state across public route navigation.
    // Session validation is handled when a protected route is requested.
    if (clientUser !== undefined) {
      return;
    }

    if (initialUser !== null) {
      return;
    }

    if (!hasSessionCookie) {
      setIsAuthReady(true);
      return;
    }

    // Public pages must not make a browser auth request just because a cookie
    // exists. The backend may expire that cookie on a 401 response. Protected
    // routes are checked by the proxy before the page is rendered.
    if (!isProtectedPath(pathname)) {
      setIsAuthReady(true);
      return;
    }

    let cancelled = false;

    void fetchCurrentUser().then((current) => {
      if (cancelled) {
        return;
      }
      setClientUser(current);
      setIsAuthReady(true);
    });

    return () => {
      cancelled = true;
    };
  }, [clientUser, initialUser, hasSessionCookie, pathname]);

  const value = useMemo(
    () => ({
      user,
      isAuthReady,
      isAuthTransitioning,
      isAuthenticated: user !== null,
      setUser,
      refreshUser,
      beginAuthTransition,
      endAuthTransition,
      logout: logoutUser,
    }),
    [
      user,
      isAuthReady,
      isAuthTransitioning,
      setUser,
      refreshUser,
      beginAuthTransition,
      endAuthTransition,
      logoutUser,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}
