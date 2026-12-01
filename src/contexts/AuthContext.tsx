import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { AuthUser, LoginPayload, RegisterPayload, UserRole } from '../types/auth';
import { UserProfile } from '../types/navigation';
import {
  authService,
  canAccessAdminPortal,
  canAccessTeacherPortal,
  GUEST_USER_PROFILE,
  toUserProfile,
} from '../services/authService';
import { tokenStorage } from '../services/api';

export type AuthModalMode = 'login' | 'register';

interface AuthContextValue {
  user: AuthUser | null;
  profile: UserProfile;
  role: UserRole;
  isAuthenticated: boolean;
  isGuest: boolean;
  isLoading: boolean;
  error: string | null;
  canAccessTeacher: boolean;
  canAccessAdmin: boolean;
  isAuthModalOpen: boolean;
  authModalMode: AuthModalMode;
  openAuthModal: (mode?: AuthModalMode) => void;
  closeAuthModal: () => void;
  login: (payload: LoginPayload) => Promise<boolean>;
  register: (payload: RegisterPayload) => Promise<boolean>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [authModalMode, setAuthModalMode] = useState<AuthModalMode>('login');

  const refreshSession = useCallback(async () => {
    if (!tokenStorage.get()) {
      setUser(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const me = await authService.getMe();
      setUser(me);
    } catch {
      // Keep local guest fallback if backend is unreachable
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSession();
  }, [refreshSession]);

  const openAuthModal = useCallback((mode: AuthModalMode = 'login') => {
    setError(null);
    setAuthModalMode(mode);
    setIsAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setError(null);
    setIsAuthModalOpen(false);
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const login = useCallback(async (payload: LoginPayload): Promise<boolean> => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await authService.login(payload);
      setUser(res.user);
      setIsAuthModalOpen(false);
      return true;
    } catch (err: any) {
      setError(err?.message || 'Unable to sign in. Please verify your credentials.');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const register = useCallback(async (payload: RegisterPayload): Promise<boolean> => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await authService.register(payload);
      setUser(res.user);
      setIsAuthModalOpen(false);
      return true;
    } catch (err: any) {
      setError(err?.message || 'Unable to create account. Please review your details.');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    setIsLoading(true);
    try {
      await authService.logout();
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const value = useMemo<AuthContextValue>(() => {
    const role: UserRole = user?.role ?? 'guest';
    const profile: UserProfile = user ? toUserProfile(user) : GUEST_USER_PROFILE;

    return {
      user,
      profile,
      role,
      isAuthenticated: Boolean(user),
      isGuest: !user,
      isLoading,
      error,
      canAccessTeacher: canAccessTeacherPortal(role),
      canAccessAdmin: canAccessAdminPortal(role),
      isAuthModalOpen,
      authModalMode,
      openAuthModal,
      closeAuthModal,
      login,
      register,
      logout,
      refreshSession,
      clearError,
    };
  }, [
    user,
    isLoading,
    error,
    isAuthModalOpen,
    authModalMode,
    openAuthModal,
    closeAuthModal,
    login,
    register,
    logout,
    refreshSession,
    clearError,
  ]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
