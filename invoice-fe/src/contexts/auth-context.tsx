import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { tokenStorage } from '@/lib/axios';
import { decodeJwtPayload, isTokenExpired, type DecodedJwtUser } from '@/lib/jwt';

interface AuthContextValue {
  accessToken: string | null;
  user: DecodedJwtUser | null;
  isAuthenticated: boolean;
  loginWithTokens: (accessToken: string, refreshToken: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function getInitialToken(): string | null {
  const token = tokenStorage.getAccessToken();
  if (!token || isTokenExpired(token)) {
    tokenStorage.clear();
    return null;
  }
  return token;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [accessToken, setAccessToken] = useState<string | null>(getInitialToken);

  const loginWithTokens = useCallback((nextAccessToken: string, nextRefreshToken: string) => {
    tokenStorage.setTokens(nextAccessToken, nextRefreshToken);
    setAccessToken(nextAccessToken);
  }, []);

  const logout = useCallback(() => {
    tokenStorage.clear();
    setAccessToken(null);
  }, []);

  const value = useMemo<AuthContextValue>(() => {
    const user = decodeJwtPayload(accessToken);
    return {
      accessToken,
      user,
      isAuthenticated: Boolean(accessToken),
      loginWithTokens,
      logout,
    };
  }, [accessToken, loginWithTokens, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
