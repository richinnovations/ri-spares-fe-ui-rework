'use client';

import { Paper, Title, Text } from '@mantine/core';
import { LineChart } from '@mantine/charts';
import type { TimeSeriesPoint } from '../../types/analytics.types';

interface Props { points: TimeSeriesPoint[] | null }

export function MissedSalesChart({ points }: Props) {
  return (
    <Paper p="md" withBorder radius="md">
      <Title order={4}>Missed sales over time</Title>
      <Text size="sm" c="dimmed" mb="sm">
        Lost-orders count vs. raw exposure count by day
      </Text>
      {points && points.length > 0 ? (
        <LineChart
          h={260}
          data={points}
          dataKey="date"
          series={[
            { name: 'lostOrders', label: 'Lost orders', color: 'red.6' },
            { name: 'exposures', label: 'Exposures', color: 'blue.5' },
          ]}
          curveType="linear"
          withLegend
        />
      ) : (
        <Text size="sm" c="dimmed">No data in range.</Text>
      )}
    </Paper>
  );
}
