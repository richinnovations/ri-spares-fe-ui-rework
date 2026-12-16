/**
 * Admin Authentication Hook
 *
 * Reads session from localStorage via auth helpers.
 */

'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { getSession, clearSession } from '@/lib/api/auth';
import type { AdminRole } from '../types/admin.types';

interface AdminSession {
  loggedIn: boolean;
  name: string;
  email: string;
  role?: AdminRole;
}

interface UseAdminAuthReturn {
  session: AdminSession | null;
  loading: boolean;
  error: string | null;
  isSuperAdmin: boolean;
  isAdmin: boolean;
  refetchSession: () => Promise<void>;
}

export function useAdminAuth(): UseAdminAuthReturn {
  const router = useRouter();
  const [session, setSession] = useState<AdminSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const checkSession = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const adminSession = getSession('admin');

      if (!adminSession.loggedIn) {
        console.log('[Admin Auth] Not an admin user, redirecting');
        router.push('/auth/admin/login');
        return;
      }

      const role = (adminSession.role as AdminRole | null) ?? undefined;

      if (!role || (role !== 'ADMIN' && role !== 'SUPER_ADMIN')) {
        console.log('[Admin Auth] Insufficient permissions, role:', role);
        setError('You do not have permission to access the admin portal');
        setTimeout(() => router.push('/'), 2000);
        return;
      }

      setSession({
        loggedIn: true,
        name:  adminSession.name  ?? 'Admin User',
        email: adminSession.email ?? '',
        role,
      });
    } catch (err) {
      console.error('[Admin Auth] Session check failed:', err);
      setError('Failed to verify session. Please try again.');
      setTimeout(() => router.push('/auth/admin/login'), 2000);
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'admin_session_changed') {
        checkSession();
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [checkSession]);

  useEffect(() => {
    if (!session) return;
    const interval = setInterval(() => checkSession(), 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [session, checkSession]);

  return {
    session,
    loading,
    error,
    isSuperAdmin: session?.role === 'SUPER_ADMIN',
    isAdmin: session?.role === 'ADMIN' || session?.role === 'SUPER_ADMIN',
    refetchSession: checkSession,
  };
}

export function useAdminPermission(requiredRole: AdminRole): {
  hasPermission: boolean;
  loading: boolean;
} {
  const { session, loading } = useAdminAuth();

  const hasPermission = (() => {
    if (!session?.role) return false;
    if (session.role === 'SUPER_ADMIN') return true;
    if (requiredRole === 'ADMIN' && session.role === 'ADMIN') return true;
    return false;
  })();

  return { hasPermission, loading };
}

export function useAdminLogout(): {
  logout: () => Promise<void>;
  loading: boolean;
  error: string | null;
} {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const logout = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      clearSession('admin');
      localStorage.setItem('admin_session_changed', Date.now().toString());
      router.push('/auth/admin/login');
    } catch (err) {
      console.error('[Admin Auth] Logout failed:', err);
      setError('Failed to logout. Please try again.');
      clearSession('admin');
      setTimeout(() => router.push('/auth/admin/login'), 2000);
    } finally {
      setLoading(false);
    }
  }, [router]);

  return { logout, loading, error };
}
