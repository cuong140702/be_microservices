import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { tokenStorage } from '@/lib/axios';
import { decodeJwtPayload, isTokenExpired, type DecodedJwtUser } from '@/lib/jwt';
import { useMeQuery } from '@/hooks/use-users';

interface AuthContextValue {
  accessToken: string | null;
  user: DecodedJwtUser | null;
  permissions: string[];
  roleNames: string[];
  isAuthenticated: boolean;
  hasPermission: (permission: string) => boolean;
  loginWithTokens: (accessToken: string, refreshToken: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function getInitialToken(): string | null {
  const token = tokenStorage.getAccessToken();
  if (!token) return null;
  if (isTokenExpired(token) && !tokenStorage.getRefreshToken()) {
    tokenStorage.clear();
    return null;
  }
  return token;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [accessToken, setAccessToken] = useState<string | null>(getInitialToken);
  const isAuthenticated = Boolean(accessToken);

  const { data: meData } = useMeQuery(isAuthenticated);

  const loginWithTokens = useCallback(
    (nextAccessToken: string, nextRefreshToken: string) => {
      tokenStorage.setTokens(nextAccessToken, nextRefreshToken);
      setAccessToken(nextAccessToken);
      queryClient.invalidateQueries({ queryKey: ['user', 'me'] });
    },
    [queryClient],
  );

  const logout = useCallback(() => {
    tokenStorage.clear();
    setAccessToken(null);
    queryClient.clear();
  }, [queryClient]);

  const permissions = useMemo(() => meData?.permissions ?? [], [meData?.permissions]);

  const roleNames = useMemo(
    () => (meData?.user?.roles ?? []).map((r) => r.name),
    [meData?.user?.roles],
  );

  const hasPermission = useCallback(
    (permission: string) => {
      if (permissions.length === 0) return true;
      return permissions.includes(permission);
    },
    [permissions],
  );

  const value = useMemo<AuthContextValue>(() => {
    const user = decodeJwtPayload(accessToken);
    return {
      accessToken,
      user,
      permissions,
      roleNames,
      isAuthenticated,
      hasPermission,
      loginWithTokens,
      logout,
    };
  }, [accessToken, permissions, roleNames, isAuthenticated, hasPermission, loginWithTokens, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
