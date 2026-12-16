import { Paper, SimpleGrid, Stack, Text } from '@mantine/core';
import type { MissedSalesKpis } from '../../types/analytics.types';

interface Props { kpis: MissedSalesKpis | null }

export function MissedSalesKpiStrip({ kpis }: Props) {
  const items: Array<{ label: string; value: string }> = kpis
    ? [
        { label: 'Lost orders', value: kpis.lostOrders.toLocaleString('en-US') },
        { label: 'Lost revenue', value: kpis.lostRevenue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) },
        { label: 'Avg price gap', value: kpis.avgPriceGap.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) },
        { label: 'Exposures', value: kpis.exposureCount.toLocaleString('en-US') },
      ]
    : ['Lost orders', 'Lost revenue', 'Avg price gap', 'Exposures'].map((l) => ({ label: l, value: '—' }));

  return (
    <SimpleGrid cols={{ base: 1, sm: 2, md: 4 }} spacing="md">
      {items.map((it) => (
        <Paper key={it.label} p="md" withBorder radius="md">
          <Stack gap={4}>
            <Text size="sm" c="dimmed">{it.label}</Text>
            <Text size="xl" fw={700}>{it.value}</Text>
          </Stack>
        </Paper>
      ))}
    </SimpleGrid>
  );
}
