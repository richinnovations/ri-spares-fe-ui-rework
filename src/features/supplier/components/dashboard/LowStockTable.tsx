'use client';

// src/features/supplier/components/dashboard/LowStockTable.tsx

import { Paper, Title, Table, Text, Badge, Group, Skeleton } from '@mantine/core';
import type { LowStockItem } from '../../types/dashboard.types';

const currency = (v: string) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(v));

const humanize = (s: string) =>
  s
    .toLowerCase()
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

export function LowStockTable({ items }: { items: LowStockItem[] | null }) {
  const loading = items === null;

  return (
    <Paper withBorder p="lg" radius="md" style={{ backgroundColor: '#ffffff' }}>
      <Group justify="space-between" mb="lg">
        <Title order={3} fw={800} style={{ color: '#1e293b' }}>
          Low Stock Item(s)
        </Title>
        {!loading && items.length > 0 && (
          <Badge color="red" variant="light">
            {items.length} need restocking
          </Badge>
        )}
      </Group>

      <Table
        highlightOnHover
        withRowBorders={false}
        style={{ borderCollapse: 'separate', borderSpacing: '0 8px' }}
      >
        <Table.Thead style={{ backgroundColor: '#f8fafc' }}>
          <Table.Tr>
            <Table.Th style={{ borderRadius: '8px 0 0 8px', padding: '12px' }}>Part No.</Table.Th>
            <Table.Th>Product Name</Table.Th>
            <Table.Th>Condition</Table.Th>
            <Table.Th>Price</Table.Th>
            <Table.Th style={{ borderRadius: '0 8px 8px 0' }}>On Hand</Table.Th>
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
          ) : items.length === 0 ? (
            <Table.Tr>
              <Table.Td
                colSpan={5}
                style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}
              >
                No Data Available
              </Table.Td>
            </Table.Tr>
          ) : (
            items.map((item, i) => {
              const available = Math.max(item.quantityOnHand - item.quantityReserved, 0);
              return (
                <Table.Tr key={`${item.catalogItem?.partNumber ?? 'unknown'}-${i}`}>
                  <Table.Td style={{ fontWeight: 600 }}>
                    {item.catalogItem?.partNumber ?? '—'}
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm" c="dimmed" lineClamp={1}>
                      {item.catalogItem?.partName ?? '—'}
                    </Text>
                  </Table.Td>
                  <Table.Td>
                    <Badge variant="light" size="sm" color="gray">
                      {humanize(item.condition)}
                    </Badge>
                  </Table.Td>
                  <Table.Td>
                    {item.catalogItem ? currency(item.catalogItem.listPrice) : '—'}
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm" fw={700} c={item.quantityOnHand === 0 ? 'red' : 'orange'}>
                      {item.quantityOnHand}
                    </Text>
                    <Text size="xs" c="dimmed">
                      {available} available
                    </Text>
                  </Table.Td>
                </Table.Tr>
              );
            })
          )}
        </Table.Tbody>
      </Table>
    </Paper>
  );
}
