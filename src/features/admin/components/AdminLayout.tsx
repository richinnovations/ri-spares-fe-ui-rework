/**
 * Admin Layout Component
 * 
 * Main layout wrapper for all admin portal pages.
 * Handles authentication, sidebar state, and responsive design.
 */

'use client';

import { useState, useEffect, type ReactNode } from 'react';
import { GearLoader } from '@/components/ui';
import { useAdminAuth } from '../hooks/useAdminAuth';
import AdminSidebar from './AdminSidebar';
import AdminHeader from './AdminHeader';
import styles from './AdminLayout.module.scss';

interface AdminLayoutProps {
  children: ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  const { session, loading, error, isSuperAdmin } = useAdminAuth();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Load sidebar state from localStorage on mount
  useEffect(() => {
    setMounted(true);
    const saved = localStorage.getItem('admin_sidebar_collapsed');
    if (saved !== null) {
      setSidebarCollapsed(saved === 'true');
    }
  }, []);

  // Save sidebar state to localStorage
  const toggleSidebar = () => {
    const newState = !sidebarCollapsed;
    setSidebarCollapsed(newState);
    localStorage.setItem('admin_sidebar_collapsed', String(newState));
  };

  // Show loading state
  if (loading || !mounted) {
    return (
      <div className={styles.loadingContainer}>
        <GearLoader size="lg" decorative />
        <p className={styles.loadingText}>Verifying session...</p>
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div className={styles.errorContainer}>
        <div className={styles.errorIcon}>⚠️</div>
        <h2 className={styles.errorTitle}>Access Error</h2>
        <p className={styles.errorMessage}>{error}</p>
        <p className={styles.errorHint}>You will be redirected shortly...</p>
      </div>
    );
  }

  // Show nothing if no session (redirecting)
  if (!session) {
    return null;
  }

  return (
    <div className={styles.adminLayout}>
      <AdminSidebar 
        collapsed={sidebarCollapsed} 
        isSuperAdmin={isSuperAdmin}
      />
      
      <div className={`${styles.mainContent} ${sidebarCollapsed ? styles.collapsed : ''}`}>
        <AdminHeader 
          onToggleSidebar={toggleSidebar}
          sidebarCollapsed={sidebarCollapsed}
          userName={session.name}
          userRole={session.role}
        />
        
        <main className={styles.contentArea}>
          {children}
        </main>
      </div>
    </div>
  );
}
