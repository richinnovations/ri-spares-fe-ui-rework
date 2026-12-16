'use client';

import { Title, Paper, Table, Text, Stack } from '@mantine/core';

export default function OrderDelivery() {
    return (
        <Stack gap="xl">
            <Title order={2} fw={800} style={{ fontSize: '28px', color: '#1e293b' }}>Order Delivery</Title>

            <Paper withBorder p="lg" radius="md" style={{ backgroundColor: '#ffffff' }}>
                <Table highlightOnHover withRowBorders={false} style={{ borderCollapse: 'separate', borderSpacing: '0 8px' }}>
                    <Table.Thead style={{ backgroundColor: '#f8fafc' }}>
                        <Table.Tr>
                            <Table.Th style={{ borderRadius: '8px 0 0 8px', padding: '12px' }}>Order Number</Table.Th>
                            <Table.Th>Customer</Table.Th>
                            <Table.Th>Total Cost</Table.Th>
                            <Table.Th>Payment Method</Table.Th>
                            <Table.Th>Rider</Table.Th>
                            <Table.Th style={{ borderRadius: '0 8px 8px 0' }}>Actions</Table.Th>
                        </Table.Tr>
                    </Table.Thead>
                    <Table.Tbody>
                        <Table.Tr>
                            <Table.Td colSpan={6} style={{ textAlign: 'center', padding: '60px', color: '#64748b' }}>
                                No Order Deliveries Available
                            </Table.Td>
                        </Table.Tr>
                    </Table.Tbody>
                </Table>
            </Paper>
        </Stack>
    );
}
