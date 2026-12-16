'use client';

import { useState } from 'react';
import { Button, Group, Paper, Table, Text, Title } from '@mantine/core';
import type { DetailRow } from '../../types/analytics.types';
import { supplierAnalyticsService } from '../../services/supplierAnalyticsService';

interface Props {
  rows: DetailRow[] | null;
  range: { from: string; to: string };
}

export function MissedSalesDetailTable({ rows, range }: Props) {
  const [downloading, setDownloading] = useState(false);

  async function onDownload() {
    if (downloading) return;
    setDownloading(true);
    try {
      await supplierAnalyticsService.downloadCsv(range);
    } finally {
      setDownloading(false);
    }
  }

  return (
    <Paper p="md" withBorder radius="md">
      <Group justify="space-between" mb="sm">
        <Title order={4}>Detail — every exposure</Title>
        <Button variant="default" onClick={onDownload} loading={downloading}>
          Download CSV
        </Button>
      </Group>
      {rows && rows.length > 0 ? (
        <Table striped withTableBorder>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Date</Table.Th>
              <Table.Th>Part #</Table.Th>
              <Table.Th>Competitor</Table.Th>
              <Table.Th>My price</Table.Th>
              <Table.Th>Winning price</Table.Th>
              <Table.Th>Gap</Table.Th>
              <Table.Th>Lost order</Table.Th>
              <Table.Th>Lost rev</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {rows.map((r) => (
              <Table.Tr key={r.exposureId}>
                <Table.Td>{new Date(r.exposedAt).toLocaleDateString()}</Table.Td>
                <Table.Td>{r.partNumber}</Table.Td>
                <Table.Td>{r.competitorLabel}</Table.Td>
                <Table.Td>{r.myPrice.toFixed(2)}</Table.Td>
                <Table.Td>{r.winningPrice.toFixed(2)}</Table.Td>
                <Table.Td>{r.priceGap.toFixed(2)}</Table.Td>
                <Table.Td>{r.lostOrderId ? '✓' : '—'}</Table.Td>
                <Table.Td>{r.lostRevenue?.toFixed(2) ?? '—'}</Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      ) : (
        <Text size="sm" c="dimmed">No exposures in range.</Text>
      )}
    </Paper>
  );
}
