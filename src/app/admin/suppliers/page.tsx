/**
 * Supplier Management Page
 * 
 * View and manage supplier accounts.
 */

'use client';

import { Card, Text, Title } from '@mantine/core';

export default function SuppliersPage() {
  return (
    <div>
      <Title order={2} mb="md">Supplier Management</Title>
      <Card shadow="sm" padding="lg" radius="md" withBorder>
        <Text fw={500} size="lg" mb="xs">
          Supplier Management Coming Soon
        </Text>
        <Text size="sm" c="dimmed">
          View supplier list, manage status, view KYC details, and monitor supplier performance.
        </Text>
      </Card>
    </div>
  );
}
