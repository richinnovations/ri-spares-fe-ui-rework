'use client';

// src/features/supplier/components/dashboard/RecentOrdersTable.tsx

import { Paper, Title, Table, Text, Badge, Stack, Skeleton } from '@mantine/core';
import type { RecentOrder } from '../../types/dashboard.types';

const currency = (v: string) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(v));

const dateLabel = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' });

const humanize = (s: string) =>
  s
    .toLowerCase()
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

const paymentColor = (status: string) => {
  const s = status.toUpperCase();
  if (s === 'COMPLETED') return 'teal';
  if (s === 'FAILED' || s === 'REFUNDED') return 'red';
  return 'gray';
};

export function RecentOrdersTable({ orders }: { orders: RecentOrder[] | null }) {
  const loading = orders === null;

  return (
    <Paper withBorder p="lg" radius="md" style={{ backgroundColor: '#ffffff' }}>
      <Title order={3} fw={800} mb="lg" style={{ color: '#1e293b' }}>
        Recent Order(s)
      </Title>
      <Table
        highlightOnHover
        withRowBorders={false}
        style={{ borderCollapse: 'separate', borderSpacing: '0 8px' }}
      >
        <Table.Thead style={{ backgroundColor: '#f8fafc' }}>
          <Table.Tr>
            <Table.Th style={{ borderRadius: '8px 0 0 8px', padding: '12px' }}>Order Number</Table.Th>
            <Table.Th>Customer</Table.Th>
            <Table.Th>Order Date</Table.Th>
            <Table.Th>Amount</Table.Th>
            <Table.Th style={{ borderRadius: '0 8px 8px 0' }}>Status</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {loading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <Table.Tr key={i}>
                <Table.Td colSpan={5} style={{ padding: '12px' }}>
                  <Skeleton height={16} radius="sm" />
                </Table.Td>
              </Table.Tr>
            ))
          ) : orders.length === 0 ? (
            <Table.Tr>
              <Table.Td
                colSpan={5}
                style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}
              >
                No Data Available
              </Table.Td>
            </Table.Tr>
          ) : (
            orders.map((o) => (
              <Table.Tr key={o.id}>
                <Table.Td style={{ fontWeight: 600 }}>{o.orderNumber}</Table.Td>
                <Table.Td>
                  <Stack gap={0}>
                    <Text size="sm">{o.user?.fullName ?? '—'}</Text>
                    <Text size="xs" c="dimmed">
                      {o.orderItems.length} item{o.orderItems.length === 1 ? '' : 's'}
                    </Text>
                  </Stack>
                </Table.Td>
                <Table.Td>
                  <Text size="sm" c="dimmed">
                    {dateLabel(o.createdAt)}
                  </Text>
                </Table.Td>
                <Table.Td style={{ fontWeight: 600 }}>{currency(o.totalAmount)}</Table.Td>
                <Table.Td>
                  <Stack gap={4} align="flex-start">
                    <Badge variant="light" size="sm" color="blue">
                      {humanize(o.orderStatus)}
                    </Badge>
                    <Badge variant="light" size="sm" color={paymentColor(o.paymentStatus)}>
                      {humanize(o.paymentStatus)}
                    </Badge>
                  </Stack>
                </Table.Td>
              </Table.Tr>
            ))
          )}
        </Table.Tbody>
      </Table>
    </Paper>
  );
}
