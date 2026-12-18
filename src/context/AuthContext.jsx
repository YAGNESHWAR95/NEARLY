import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  getStoredSessionRaw,
  setAccessToken,
  setStoredSessionRaw,
  setUnauthorizedHandler,
} from '@/api/client';
import { realtimeClient } from '@/api/realtime';
import { authApi, customerApi } from '@/api/services';

const AuthContext = createContext(null);

function readInitialSession() {
  const raw = getStoredSessionRaw();
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (parsed?.accessToken && parsed?.user) {
      setAccessToken(parsed.accessToken);
      return parsed;
    }
  } catch {
    setStoredSessionRaw(null);
  }
  return null;
}

export const AuthProvider = ({ children }) => {
  const [initialSession] = useState(() => readInitialSession());
  const [user, setUser] = useState(initialSession?.user ?? null);
  const [savedItems, setSavedItems] = useState([]);
  const [isLoading, setIsLoading] = useState(Boolean(initialSession));

  const applySession = useCallback((session) => {
    if (session) {
      setAccessToken(session.accessToken);
      setStoredSessionRaw(JSON.stringify(session));
      setUser(session.user);
      realtimeClient.connect(session.accessToken);
    } else {
      setAccessToken(null);
      setStoredSessionRaw(null);
      setUser(null);
      setSavedItems([]);
      realtimeClient.disconnect();
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    try {
      const profile = await customerApi.getMe();
      setUser(profile);
      setSavedItems(profile.saved ?? []);
    } catch {
      // Non-customer or expired session handled gracefully
    }
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => applySession(null));

    if (initialSession) {
      realtimeClient.connect(initialSession.accessToken);
      customerApi
        .getMe()
        .then((profile) => {
          setUser(profile);
          setSavedItems(profile.saved ?? []);
        })
        .catch(() => {
          // Keep basic session if profile endpoint unavailable
        })
        .finally(() => setIsLoading(false));
      return;
    }
    setIsLoading(false);
  }, [applySession, initialSession]);

  const login = useCallback(
    async (email, password) => {
      const session = await authApi.login({ email, password });
      applySession(session);
      try {
        const me = await customerApi.getMe();
        setSavedItems(me.saved ?? []);
      } catch {
        setSavedItems([]);
      }
      return session.user;
    },
    [applySession],
  );

  const register = useCallback(
    async (payload) => {
      const session = await authApi.register(payload);
      applySession(session);
      setSavedItems([]);
      return session.user;
    },
    [applySession],
  );

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // Always clear local session even if server logout fails
    }
    applySession(null);
  }, [applySession]);

  const isSaved = useCallback(
    (targetType, targetId) =>
      savedItems.some((item) => item.targetType === targetType && item.targetId === targetId),
    [savedItems],
  );

  const toggleSave = useCallback(
    async (targetType, targetId) => {
      const existing = savedItems.find(
        (item) => item.targetType === targetType && item.targetId === targetId,
      );
      if (existing) {
        await customerApi.removeSaved(existing.savedId);
        setSavedItems((prev) => prev.filter((item) => item.savedId !== existing.savedId));
        return false;
      }
      const created = await customerApi.saveItem({ targetType, targetId });
      setSavedItems((prev) => [created, ...prev]);
      return true;
    },
    [savedItems],
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        savedItems,
        isAuthenticated: Boolean(user),
        isLoading,
        login,
        register,
        logout,
        refreshProfile,
        toggleSave,
        isSaved,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
