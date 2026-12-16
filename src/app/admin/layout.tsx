/**
 * Admin Portal Layout
 * 
 * Root layout for all admin portal pages.
 * Wraps pages with AdminLayout component which handles auth and navigation.
 */

import AdminLayout from '@/features/admin/components/AdminLayout';
import { ModuleThemeProvider } from '@/providers/theme/ModuleThemeProvider';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Admin Portal - PartLogiq',
  description: 'PartLogiq Admin Portal - Manage KYC, catalog, inventory, and analytics',
};

export default function AdminPortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Nested provider overrides the root customer theme with the Admin theme/tokens.
  return (
    <ModuleThemeProvider module="admin">
      <AdminLayout>{children}</AdminLayout>
    </ModuleThemeProvider>
  );
}
