'use client';

// src/features/supplier/components/DashboardOverview.tsx
//
// Container: owns fetching, hands nullable data down to presentational
// components. Mirrors the pattern used by SupplierAnalyticsPage — allSettled so
// one failed call doesn't blank the whole dashboard.

import { useEffect, useState } from 'react';
import { Alert, Badge, Group, SimpleGrid, Stack, Title } from '@mantine/core';
import { supplierDashboardService } from '../services/supplierDashboardService';
import type {
  DashboardStatsResponse,
  RecentOrder,
  LowStockItem,
} from '../types/dashboard.types';
import { DashboardStatsGrid } from './dashboard/DashboardStatsGrid';
import { RecentOrdersTable } from './dashboard/RecentOrdersTable';
import { LowStockTable } from './dashboard/LowStockTable';

const humanize = (s: string) =>
  s
    .toLowerCase()
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

export default function DashboardOverview() {
  const [statsResponse, setStatsResponse] = useState<DashboardStatsResponse | null>(null);
  const [recentOrders, setRecentOrders] = useState<RecentOrder[] | null>(null);
  const [lowStock, setLowStock] = useState<LowStockItem[] | null>(null);
  const [failed, setFailed] = useState<string[]>([]);

  useEffect(() => {
    let cancelled = false;

    const apply =
      <T,>(setter: (v: T | null) => void, label: string, broken: string[]) =>
      (r: PromiseSettledResult<T>) => {
        if (cancelled) return;
        if (r.status === 'fulfilled') {
          setter(r.value);
        } else {
          setter(null);
          broken.push(label);
          // eslint-disable-next-line no-console
          console.error('[supplier dashboard]', label, r.reason);
        }
      };

    Promise.allSettled([
      supplierDashboardService.getStats(),
      supplierDashboardService.getRecentOrders(),
      supplierDashboardService.getLowStock(),
    ]).then(([s, o, l]) => {
      if (cancelled) return;
      const broken: string[] = [];
      apply<DashboardStatsResponse>(setStatsResponse, 'stats', broken)(
        s as PromiseSettledResult<DashboardStatsResponse>,
      );
      apply<RecentOrder[]>(setRecentOrders, 'recent orders', broken)(
        o as PromiseSettledResult<RecentOrder[]>,
      );
      apply<LowStockItem[]>(setLowStock, 'low stock', broken)(
        l as PromiseSettledResult<LowStockItem[]>,
      );
      setFailed(broken);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  const supplier = statsResponse?.supplier ?? null;

  return (
    <Stack gap="xl">
      <Group justify="space-between" align="center">
        <Title order={2} fw={800} style={{ fontSize: '28px', color: '#1e293b' }}>
          Dashboard Overview
        </Title>
        {supplier && (
          <Group gap="xs">
            <Title order={5} fw={600} style={{ color: '#475569' }}>
              {supplier.businessName ?? 'Unnamed supplier'}
            </Title>
            <Badge variant="light" color="gray">
              {humanize(supplier.status)}
            </Badge>
          </Group>
        )}
      </Group>

      {failed.length > 0 && (
        <Alert color="yellow" variant="light" title="Some data could not be loaded">
          Failed to load: {failed.join(', ')}. The remaining panels are unaffected.
        </Alert>
      )}

      <DashboardStatsGrid stats={statsResponse?.stats ?? null} />

      <SimpleGrid cols={{ base: 1, lg: 2 }} spacing="lg">
        <LowStockTable items={lowStock} />
        <RecentOrdersTable orders={recentOrders} />
      </SimpleGrid>
    </Stack>
  );
}
