'use client';

// src/features/supplier/components/AllOrders.tsx
//
// Backed by GET /supplier/dashboard/recent-orders (10 newest orders).
// Search and status filtering are client-side over those rows — see the note
// in supplierOrdersService.ts.

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Title,
  Paper,
  Table,
  Text,
  Stack,
  TextInput,
  ActionIcon,
  Group,
  Badge,
  Select,
  Skeleton,
  Button,
  Box,
  Collapse,
  Alert,
} from '@mantine/core';
import { FaSearch, FaChevronDown, FaChevronUp, FaRedo, FaBox } from 'react-icons/fa';
import { supplierOrdersService } from '../services/supplierOrdersService';
import { totalQuantity, type SupplierOrder } from '../types/order.types';

// ── Formatting ───────────────────────────────────────────────────────────────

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

const orderStatusColor = (status: string) => {
  switch (status.toUpperCase()) {
    case 'DELIVERED':
      return 'teal';
    case 'CANCELLED':
    case 'RETURNED':
      return 'red';
    case 'PROCESSING':
    case 'CONFIRMED':
      return 'blue';
    case 'SHIPPED':
      return 'indigo';
    default:
      return 'gray';
  }
};

const paymentStatusColor = (status: string) => {
  switch (status.toUpperCase()) {
    case 'COMPLETED':
      return 'teal';
    case 'FAILED':
    case 'REFUNDED':
      return 'red';
    case 'PENDING':
      return 'yellow';
    default:
      return 'gray';
  }
};

// ── Expanded line items ──────────────────────────────────────────────────────

function LineItems({ order }: { order: SupplierOrder }) {
  if (order.orderItems.length === 0) {
    return (
      <Text size="sm" c="dimmed" py="sm">
        No line items on this order.
      </Text>
    );
  }

  return (
    <Box py="sm" px="md" style={{ backgroundColor: '#f8fafc', borderRadius: 8 }}>
      <Group justify="space-between" mb="xs">
        <Text size="sm" fw={700} style={{ color: '#1e293b' }}>
          Line Items
        </Text>
        {order.user && (
          <Text size="xs" c="dimmed">
            {order.user.fullName ?? order.user.email}
            {order.user.phone ? ` · ${order.user.phone}` : ''}
          </Text>
        )}
      </Group>

      <Table withRowBorders={false} verticalSpacing={6}>
        <Table.Thead>
          <Table.Tr>
            <Table.Th style={{ fontSize: 12, color: '#64748b' }}>Part No.</Table.Th>
            <Table.Th style={{ fontSize: 12, color: '#64748b' }}>Part Name</Table.Th>
            <Table.Th style={{ fontSize: 12, color: '#64748b' }}>Qty</Table.Th>
            <Table.Th style={{ fontSize: 12, color: '#64748b' }}>Unit Price</Table.Th>
            <Table.Th style={{ fontSize: 12, color: '#64748b' }}>Line Total</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {order.orderItems.map((item, i) => (
            <Table.Tr key={`${item.catalogItem?.partNumber ?? 'item'}-${i}`}>
              <Table.Td>
                <Text size="sm" fw={600}>
                  {item.catalogItem?.partNumber ?? '—'}
                </Text>
              </Table.Td>
              <Table.Td>
                <Text size="sm" c="dimmed">
                  {item.catalogItem?.partName ?? '—'}
                </Text>
              </Table.Td>
              <Table.Td>
                <Text size="sm">{item.quantity}</Text>
              </Table.Td>
              <Table.Td>
                <Text size="sm">{currency(item.unitPrice)}</Text>
              </Table.Td>
              <Table.Td>
                <Text size="sm" fw={600}>
                  {currency(String(Number(item.unitPrice) * item.quantity))}
                </Text>
              </Table.Td>
            </Table.Tr>
          ))}
        </Table.Tbody>
      </Table>
    </Box>
  );
}

// ── Component ────────────────────────────────────────────────────────────────

export default function AllOrders() {
  const [orders, setOrders] = useState<SupplierOrder[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const load = useCallback(async () => {
    setLoadError(null);
    try {
      const data = await supplierOrdersService.list();
      setOrders(data);
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('[orders] failed to load', err);
      setOrders(null);
      setLoadError("We couldn't load your orders. Please try again.");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const toggle = (id: string) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  /** Statuses actually present in the data — no hardcoded enum to drift. */
  const statusOptions = useMemo(() => {
    const unique = Array.from(new Set((orders ?? []).map((o) => o.orderStatus)));
    return unique.map((s) => ({ value: s, label: humanize(s) }));
  }, [orders]);

  const filtered = useMemo(() => {
    if (!orders) return [];
    const term = search.trim().toLowerCase();

    return orders.filter((o) => {
      if (statusFilter && o.orderStatus !== statusFilter) return false;
      if (!term) return true;

      const haystack = [
        o.orderNumber,
        o.user?.fullName ?? '',
        o.user?.email ?? '',
        ...o.orderItems.map((i) => i.catalogItem?.partNumber ?? ''),
        ...o.orderItems.map((i) => i.catalogItem?.partName ?? ''),
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(term);
    });
  }, [orders, search, statusFilter]);

  const loading = orders === null && !loadError;
  const hasFilters = search.trim() !== '' || statusFilter !== null;

  return (
    <Stack gap="xl">
      <Stack gap={2}>
        <Title order={2} fw={800} style={{ fontSize: '28px', color: '#1e293b' }}>
          All Orders
        </Title>
        <Text size="sm" c="dimmed">
          Showing your 10 most recent orders
        </Text>
      </Stack>

      <Group>
        <TextInput
          placeholder="Search order no., customer, part…"
          size="md"
          style={{ width: '340px' }}
          value={search}
          onChange={(e) => setSearch(e.currentTarget.value)}
          rightSection={
            <ActionIcon color="blue" variant="filled">
              <FaSearch size={14} />
            </ActionIcon>
          }
        />
        <Select
          placeholder="All statuses"
          size="md"
          data={statusOptions}
          value={statusFilter}
          onChange={setStatusFilter}
          clearable
          style={{ width: '200px' }}
          disabled={loading || statusOptions.length === 0}
        />
      </Group>

      {loadError ? (
        <Paper withBorder p="xl" radius="md" style={{ backgroundColor: '#ffffff' }}>
          <Stack align="center" gap="sm" py="xl">
            <Title order={4}>Something went wrong</Title>
            <Text c="dimmed" ta="center" maw={400}>
              {loadError}
            </Text>
            <Button
              variant="light"
              color="blue"
              mt="sm"
              leftSection={<FaRedo size={12} />}
              onClick={() => void load()}
            >
              Retry
            </Button>
          </Stack>
        </Paper>
      ) : (
        <Paper withBorder p="lg" radius="md" style={{ backgroundColor: '#ffffff' }}>
          <Alert color="blue" variant="light" mb="md">
            Payment method isn&apos;t returned by the API yet — the Payment column shows payment
            status instead.
          </Alert>

          <Table
            highlightOnHover
            withRowBorders={false}
            style={{ borderCollapse: 'separate', borderSpacing: '0 8px' }}
          >
            <Table.Thead style={{ backgroundColor: '#f8fafc' }}>
              <Table.Tr>
                <Table.Th style={{ borderRadius: '8px 0 0 8px', padding: '12px' }}>
                  Order Number
                </Table.Th>
                <Table.Th>Date</Table.Th>
                <Table.Th>Total Qty</Table.Th>
                <Table.Th>Total Cost</Table.Th>
                <Table.Th>Payment</Table.Th>
                <Table.Th>Status</Table.Th>
                <Table.Th style={{ borderRadius: '0 8px 8px 0' }}>Actions</Table.Th>
              </Table.Tr>
            </Table.Thead>

            <Table.Tbody>
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <Table.Tr key={i}>
                    <Table.Td colSpan={7} style={{ padding: '12px' }}>
                      <Skeleton height={18} radius="sm" />
                    </Table.Td>
                  </Table.Tr>
                ))
              ) : filtered.length === 0 ? (
                <Table.Tr>
                  <Table.Td
                    colSpan={7}
                    style={{ textAlign: 'center', padding: '60px', color: '#64748b' }}
                  >
                    <Stack align="center" gap="xs">
                      <FaBox size={22} color="#cbd5e1" />
                      <Text fw={600} style={{ color: '#475569' }}>
                        {hasFilters ? 'No matching orders' : 'No Orders Found'}
                      </Text>
                      <Text size="sm" c="dimmed">
                        {hasFilters
                          ? 'Try a different search term or clear the status filter.'
                          : 'Orders placed against your catalog will appear here.'}
                      </Text>
                    </Stack>
                  </Table.Td>
                </Table.Tr>
              ) : (
                filtered.map((order) => {
                  const isOpen = expanded.has(order.id);
                  return (
                    <>
                      <Table.Tr key={order.id}>
                        <Table.Td style={{ fontWeight: 600 }}>{order.orderNumber}</Table.Td>
                        <Table.Td>
                          <Text size="sm" c="dimmed">
                            {dateLabel(order.createdAt)}
                          </Text>
                        </Table.Td>
                        <Table.Td>{totalQuantity(order)}</Table.Td>
                        <Table.Td style={{ fontWeight: 600 }}>
                          {currency(order.totalAmount)}
                        </Table.Td>
                        <Table.Td>
                          <Badge
                            variant="light"
                            size="sm"
                            color={paymentStatusColor(order.paymentStatus)}
                          >
                            {humanize(order.paymentStatus)}
                          </Badge>
                        </Table.Td>
                        <Table.Td>
                          <Badge
                            variant="light"
                            size="sm"
                            color={orderStatusColor(order.orderStatus)}
                          >
                            {humanize(order.orderStatus)}
                          </Badge>
                        </Table.Td>
                        <Table.Td>
                          <Button
                            variant="subtle"
                            size="xs"
                            color="blue"
                            rightSection={
                              isOpen ? <FaChevronUp size={10} /> : <FaChevronDown size={10} />
                            }
                            onClick={() => toggle(order.id)}
                          >
                            {isOpen ? 'Hide' : 'Details'}
                          </Button>
                        </Table.Td>
                      </Table.Tr>

                      <Table.Tr key={`${order.id}-detail`}>
                        <Table.Td colSpan={7} style={{ padding: 0, border: 'none' }}>
                          <Collapse in={isOpen}>
                            <LineItems order={order} />
                          </Collapse>
                        </Table.Td>
                      </Table.Tr>
                    </>
                  );
                })
              )}
            </Table.Tbody>
          </Table>
        </Paper>
      )}
    </Stack>
  );
}
