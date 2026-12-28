import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { apiRequest, getAdminToken, setAdminToken, setUnauthorizedHandler } from '@/src/services/api';
import type { Profile, UserRole } from '@/src/types';

export type PasswordSource = 'env' | 'db' | 'unclaimed';

interface AdminStatusResponse {
  configured: boolean;
  passwordSource: PasswordSource;
  passwordUpdatedAt: string | null;
}

interface AuthSessionResponse {
  token: string;
  expiresAt: string;
  passwordSource: PasswordSource;
  passwordUpdatedAt: string | null;
}

interface AuthContextValue {
  configured: boolean;
  setupRequired: boolean;
  authenticated: boolean;
  passwordSource: PasswordSource;
  passwordUpdatedAt: string | null;
  activeSessions: number;
  profile: Profile | null;
  loading: boolean;
  setupPassword: (password: string) => Promise<{ error: string | null }>;
  signIn: (password: string) => Promise<{ error: string | null }>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<{ error: string | null }>;
  logoutAllOtherSessions: () => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  refreshStatus: () => Promise<void>;
  hasRole: (roles: UserRole[]) => boolean;
}

const DEFAULT_ADMIN_PROFILE: Profile = {
  id: 'admin-local',
  email: 'admin@elqavere.studio',
  full_name: 'Admin ELQAVERE',
  role: 'super_admin',
  is_active: true,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

const AuthContext = createContext<AuthContextValue>({
  configured: false,
  setupRequired: false,
  authenticated: false,
  passwordSource: 'unclaimed',
  passwordUpdatedAt: null,
  activeSessions: 0,
  profile: null,
  loading: true,
  setupPassword: async () => ({ error: null }),
  signIn: async () => ({ error: null }),
  changePassword: async () => ({ error: null }),
  logoutAllOtherSessions: async () => ({ error: null }),
  signOut: async () => {},
  refreshStatus: async () => {},
  hasRole: () => false,
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [configured, setConfigured] = useState(false);
  const [passwordSource, setPasswordSource] = useState<PasswordSource>('unclaimed');
  const [passwordUpdatedAt, setPasswordUpdatedAt] = useState<string | null>(null);
  const [activeSessions, setActiveSessions] = useState(0);
  const [authenticated, setAuthenticated] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);

  const clearSession = useCallback(() => {
    setAdminToken(null);
    setAuthenticated(false);
    setProfile(null);
    setActiveSessions(0);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      clearSession();
    });
    return () => setUnauthorizedHandler(null);
  }, [clearSession]);

  const refreshStatus = useCallback(async () => {
    try {
      const status = await apiRequest<AdminStatusResponse>('/api/admin/status', { auth: false });
      setConfigured(status.configured);
      setPasswordSource(status.passwordSource);
      setPasswordUpdatedAt(status.passwordUpdatedAt);

      if (getAdminToken()) {
        try {
          const me = await apiRequest<{
            profile: Profile;
            passwordSource: PasswordSource;
            passwordUpdatedAt: string | null;
            activeSessions: number;
          }>('/api/admin/me');
          setProfile(me.profile);
          setPasswordSource(me.passwordSource);
          setPasswordUpdatedAt(me.passwordUpdatedAt);
          setActiveSessions(me.activeSessions);
          setAuthenticated(true);
        } catch {
          clearSession();
        }
      }
    } catch {
      // Server temporarily unreachable
      setConfigured(false);
    } finally {
      setLoading(false);
    }
  }, [clearSession]);

  useEffect(() => {
    void refreshStatus();
  }, [refreshStatus]);

  const setupPassword = useCallback(async (password: string) => {
    try {
      const data = await apiRequest<AuthSessionResponse>('/api/admin/setup', {
        method: 'POST',
        body: { password },
        auth: false,
      });
      setAdminToken(data.token);
      setConfigured(true);
      setPasswordSource(data.passwordSource);
      setPasswordUpdatedAt(data.passwordUpdatedAt);
      setAuthenticated(true);
      setProfile(DEFAULT_ADMIN_PROFILE);
      setActiveSessions(1);
      return { error: null };
    } catch (err) {
      return { error: err instanceof Error ? err.message : 'Gagal membuat sandi admin.' };
    }
  }, []);

  const signIn = useCallback(async (password: string) => {
    try {
      const data = await apiRequest<AuthSessionResponse>('/api/admin/login', {
        method: 'POST',
        body: { password },
        auth: false,
      });
      setAdminToken(data.token);
      setConfigured(true);
      setPasswordSource(data.passwordSource);
      setPasswordUpdatedAt(data.passwordUpdatedAt);
      setAuthenticated(true);
      setProfile(DEFAULT_ADMIN_PROFILE);
      setActiveSessions(1);
      return { error: null };
    } catch (err) {
      return { error: err instanceof Error ? err.message : 'Gagal masuk ke dashboard admin.' };
    }
  }, []);

  const changePassword = useCallback(async (currentPassword: string, newPassword: string) => {
    try {
      const data = await apiRequest<{
        ok: boolean;
        passwordSource?: PasswordSource;
        passwordUpdatedAt: string | null;
        activeSessions: number;
      }>('/api/admin/change-password', {
        method: 'POST',
        body: { currentPassword, newPassword },
      });
      if (data.passwordSource) setPasswordSource(data.passwordSource);
      setPasswordUpdatedAt(data.passwordUpdatedAt);
      setActiveSessions(data.activeSessions);
      return { error: null };
    } catch (err) {
      return { error: err instanceof Error ? err.message : 'Gagal mengubah sandi admin.' };
    }
  }, []);

  const logoutAllOtherSessions = useCallback(async () => {
    try {
      const data = await apiRequest<{ ok: boolean; activeSessions: number }>('/api/admin/logout-all', {
        method: 'POST',
      });
      setActiveSessions(data.activeSessions);
      return { error: null };
    } catch (err) {
      return { error: err instanceof Error ? err.message : 'Gagal menutup sesi perangkat lain.' };
    }
  }, []);

  const signOut = useCallback(async () => {
    try {
      if (getAdminToken()) {
        await apiRequest('/api/admin/logout', { method: 'POST' });
      }
    } catch {
      // Ignore logout network error
    } finally {
      clearSession();
    }
  }, [clearSession]);

  const hasRole = useCallback(
    (roles: UserRole[]) => {
      if (!profile) return false;
      return roles.includes(profile.role);
    },
    [profile],
  );

  return (
    <AuthContext.Provider
      value={{
        configured,
        setupRequired: !loading && !configured && passwordSource === 'unclaimed',
        authenticated,
        passwordSource,
        passwordUpdatedAt,
        activeSessions,
        profile,
        loading,
        setupPassword,
        signIn,
        changePassword,
        logoutAllOtherSessions,
        signOut,
        refreshStatus,
        hasRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
