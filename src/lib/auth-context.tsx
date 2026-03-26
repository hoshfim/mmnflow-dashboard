import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { Merchant } from '@/types';
import {
  saveTokens, clearTokens, loadPersistedTokens,
  silentRefresh, getRefreshToken, getAccessToken,
  auth as authApi,
} from '@/lib/api';

interface AuthContextValue {
  merchant: Merchant | null;
  ready:    boolean;
  login:    (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, companyName: string, fullName?: string) => Promise<void>;
  logout:   () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [merchant, setMerchant] = useState<Merchant | null>(null);
  const [ready,    setReady]    = useState(false);

  useEffect(() => {
    async function boot() {
      const cached = loadPersistedTokens();
      if (cached) setMerchant(cached);
      if (getRefreshToken()) {
        await silentRefresh();
        if (!getRefreshToken() && !getAccessToken()) setMerchant(null);
      }
      setReady(true);
    }
    boot();
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const data = await authApi.login(email, password);
    saveTokens(data); setMerchant(data.merchant); setReady(true);
  }, []);

  const register = useCallback(async (email: string, password: string, companyName: string, fullName?: string) => {
    const data = await authApi.register(email, password, companyName, fullName);
    saveTokens(data); setMerchant(data.merchant); setReady(true);
  }, []);

  const logout = useCallback(async () => {
    const rt = getRefreshToken();
    if (rt) await authApi.logout(rt).catch(() => {});
    clearTokens(); setMerchant(null); setReady(false);
    window.location.href = 'https://mmnflow.com';
  }, []);

  return (
    <AuthContext.Provider value={{ merchant, ready, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
