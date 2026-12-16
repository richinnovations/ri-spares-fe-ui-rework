'use client';

// src/features/supplier/components/dashboard/DashboardStatsGrid.tsx

import { Paper, SimpleGrid, Stack, Text, Box, Skeleton } from '@mantine/core';
import {
  FaBoxOpen,
  FaCog,
  FaCheckCircle,
  FaChartBar,
  FaShoppingCart,
  FaWallet,
  FaDollarSign,
  FaHandHoldingUsd,
} from 'react-icons/fa';
import type { DashboardStats } from '../../types/dashboard.types';

const currency = (v: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(v);

const num = (v: number) => new Intl.NumberFormat('en-US').format(v);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type IconType = any;

interface Tile {
  title: string;
  value: string;
  icon: IconType;
  color: string;
  bgColor: string;
  borderColor: string;
}

function buildTiles(s: DashboardStats): Tile[] {
  return [
    {
      title: 'Order Pending',
      value: num(s.orderPending),
      icon: FaBoxOpen,
      color: '#f9a826',
      bgColor: '#fffbeb',
      borderColor: '#f59e0b',
    },
    {
      title: 'Order Processing',
      value: num(s.orderProcessing),
      icon: FaCog,
      color: '#3b82f6',
      bgColor: '#eff6ff',
      borderColor: '#3b82f6',
    },
    {
      title: 'Orders Completed!',
      value: num(s.ordersCompleted),
      icon: FaCheckCircle,
      color: '#10b981',
      bgColor: '#ecfdf5',
      borderColor: '#10b981',
    },
    {
      title: 'Total Products!',
      value: num(s.totalProducts),
      icon: FaChartBar,
      color: '#ec4899',
      bgColor: '#fdf2f8',
      borderColor: '#ec4899',
    },
    {
      title: 'Total Item Sold!',
      value: num(s.totalItemsSold),
      icon: FaShoppingCart,
      color: '#10b981',
      bgColor: '#ecfdf5',
      borderColor: '#10b981',
    },
    {
      title: 'Current Balance',
      value: currency(s.currentBalance),
      icon: FaWallet,
      color: '#f59e0b',
      bgColor: '#fffbeb',
      borderColor: '#f59e0b',
    },
    {
      title: 'Total Earning',
      value: currency(s.totalEarning),
      icon: FaDollarSign,
      color: '#8b5cf6',
      bgColor: '#f5f3ff',
      borderColor: '#8b5cf6',
    },
    {
      title: 'Pending Commission',
      value: currency(s.pendingCommission),
      icon: FaHandHoldingUsd,
      color: '#3b82f6',
      bgColor: '#eff6ff',
      borderColor: '#3b82f6',
    },
  ];
}

/** Placeholder tiles keep the grid from collapsing while stats load. */
const PLACEHOLDER_TILES: Tile[] = buildTiles({
  orderPending: 0,
  orderProcessing: 0,
  ordersCompleted: 0,
  totalProducts: 0,
  totalItemsSold: 0,
  currentBalance: 0,
  totalEarning: 0,
  pendingCommission: 0,
});

export function DashboardStatsGrid({ stats }: { stats: DashboardStats | null }) {
  const loading = stats === null;
  const tiles = stats ? buildTiles(stats) : PLACEHOLDER_TILES;

  return (
    <SimpleGrid cols={{ base: 1, sm: 2, lg: 4 }} spacing="lg">
      {tiles.map((tile) => (
        <Paper
          key={tile.title}
          withBorder
          p="lg"
          radius="md"
          style={{
            borderLeft: `4px solid ${tile.borderColor}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            backgroundColor: '#ffffff',
          }}
        >
          <Stack gap={4}>
            <Text size="xs" c="dimmed" fw={600}>
              {tile.title}
            </Text>
            {loading ? (
              <Skeleton height={28} width={80} radius="sm" />
            ) : (
              <Text size="xl" fw={800} style={{ fontSize: '24px', color: '#1e293b' }}>
                {tile.value}
              </Text>
            )}
          </Stack>
          <Box
            style={{
              backgroundColor: tile.bgColor,
              padding: '12px',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <tile.icon size={24} color={tile.color} />
          </Box>
        </Paper>
      ))}
    </SimpleGrid>
  );
}
