/**
 * Admin User Management Page
 * 
 * Manage admin users (SUPER_ADMIN only).
 */

'use client';

import { Card, Text, Title, Alert } from '@mantine/core';
import { MdInfo } from 'react-icons/md';
import { useAdminAuth } from '@/features/admin/hooks/useAdminAuth';

export default function AdminUsersPage() {
  const { isSuperAdmin, loading } = useAdminAuth();

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!isSuperAdmin) {
    return (
      <div>
        <Title order={2} mb="md">Admin Users</Title>
        <Alert icon={<MdInfo size={20} />} title="Access Denied" color="red">
          You do not have permission to access this page. Only Super Admins can manage admin users.
        </Alert>
      </div>
    );
  }

  return (
    <div>
      <Title order={2} mb="md">Admin User Management</Title>
      <Card shadow="sm" padding="lg" radius="md" withBorder>
        <Text fw={500} size="lg" mb="xs">
          Admin User Management Coming Soon
        </Text>
        <Text size="sm" c="dimmed">
          Invite new admins, manage admin status, reset passwords, and view audit logs.
        </Text>
      </Card>
    </div>
  );
}
