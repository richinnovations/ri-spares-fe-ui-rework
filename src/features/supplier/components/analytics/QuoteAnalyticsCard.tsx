import { Paper, SimpleGrid, Stack, Text, Title } from '@mantine/core';
import type { QuoteKpis } from '../../types/analytics.types';

interface Props { kpis: QuoteKpis | null }

function fmtMs(ms: number): string {
  if (ms === 0) return '—';
  const hrs = ms / 3_600_000;
  if (hrs < 1) return `${Math.round(ms / 60_000)} min`;
  if (hrs < 24) return `${hrs.toFixed(1)} h`;
  return `${(hrs / 24).toFixed(1)} d`;
}

export function QuoteAnalyticsCard({ kpis }: Props) {
  return (
    <Paper p="md" withBorder radius="md">
      <Title order={4} mb="sm">Customer quote analytics</Title>
      <SimpleGrid cols={{ base: 2, sm: 4 }} spacing="md">
        <Stack gap={2}><Text size="sm" c="dimmed">Issued</Text><Text fw={600}>{kpis?.issued.toLocaleString() ?? '—'}</Text></Stack>
        <Stack gap={2}><Text size="sm" c="dimmed">Converted</Text><Text fw={600}>{kpis?.converted.toLocaleString() ?? '—'}</Text></Stack>
        <Stack gap={2}><Text size="sm" c="dimmed">Conversion rate</Text><Text fw={600}>{kpis ? `${(kpis.conversionRate * 100).toFixed(1)}%` : '—'}</Text></Stack>
        <Stack gap={2}><Text size="sm" c="dimmed">Avg time to decision</Text><Text fw={600}>{kpis ? fmtMs(kpis.avgTimeToDecisionMs) : '—'}</Text></Stack>
      </SimpleGrid>
    </Paper>
  );
}
