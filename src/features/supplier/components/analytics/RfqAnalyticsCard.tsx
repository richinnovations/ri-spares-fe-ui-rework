import { Paper, SimpleGrid, Stack, Text, Title } from '@mantine/core';
import type { RfqKpis } from '../../types/analytics.types';

interface Props { kpis: RfqKpis | null }

export function RfqAnalyticsCard({ kpis }: Props) {
  return (
    <Paper p="md" withBorder radius="md">
      <Title order={4} mb="sm">RFQ analytics</Title>
      <SimpleGrid cols={{ base: 2, sm: 5 }} spacing="md">
        <Stack gap={2}><Text size="sm" c="dimmed">Invited</Text><Text fw={600}>{kpis?.invited.toLocaleString() ?? '—'}</Text></Stack>
        <Stack gap={2}><Text size="sm" c="dimmed">Responded</Text><Text fw={600}>{kpis?.responded.toLocaleString() ?? '—'}</Text></Stack>
        <Stack gap={2}><Text size="sm" c="dimmed">Won</Text><Text fw={600}>{kpis?.won.toLocaleString() ?? '—'}</Text></Stack>
        <Stack gap={2}><Text size="sm" c="dimmed">Lost</Text><Text fw={600}>{kpis?.lost.toLocaleString() ?? '—'}</Text></Stack>
        <Stack gap={2}><Text size="sm" c="dimmed">Avg gap when lost</Text><Text fw={600}>{kpis ? kpis.avgPriceGapWhenLost.toFixed(2) : '—'}</Text></Stack>
      </SimpleGrid>
    </Paper>
  );
}
