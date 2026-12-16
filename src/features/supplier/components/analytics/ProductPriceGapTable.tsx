import { Paper, Table, Text, Title } from '@mantine/core';
import type { ProductBreakdownRow } from '../../types/analytics.types';

interface Props { rows: ProductBreakdownRow[] | null }

export function ProductPriceGapTable({ rows }: Props) {
  return (
    <Paper p="md" withBorder radius="md">
      <Title order={4} mb="sm">Top products by lost revenue</Title>
      {rows && rows.length > 0 ? (
        <Table striped withTableBorder>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Part #</Table.Th>
              <Table.Th>Exposures</Table.Th>
              <Table.Th>Lost orders</Table.Th>
              <Table.Th>Avg gap</Table.Th>
              <Table.Th>Total lost revenue</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {rows.map((r) => (
              <Table.Tr key={r.partNumber}>
                <Table.Td>{r.partNumber}</Table.Td>
                <Table.Td>{r.exposures.toLocaleString()}</Table.Td>
                <Table.Td>{r.lostOrders.toLocaleString()}</Table.Td>
                <Table.Td>{r.avgPriceGap.toFixed(2)}</Table.Td>
                <Table.Td>{r.lostRevenue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      ) : (
        <Text size="sm" c="dimmed">No product data in range.</Text>
      )}
    </Paper>
  );
}
