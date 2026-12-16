'use client';

import { useRouter } from 'next/navigation';
import {
    Title, Paper, Stack, Group, Text, Badge, Loader, Alert, Button, Table,
} from '@mantine/core';
import { MdWarning, MdVisibility } from 'react-icons/md';
import type { RfqStatus } from '@/features/supplier/types/supplier.types';
import { useSupplierRfqs } from '@/features/supplier/hooks/useSupplierRfqs';
const statusColors: Record<RfqStatus, string> = {
    PENDING: 'yellow',
    RESPONDED: 'green',
    EXPIRED: 'gray',
    CANCELLED: 'red',
};

function formatDate(iso: string | null): string {
    if (!iso) return '—';
    return new Date(iso).toLocaleDateString(undefined, {
        year: 'numeric', month: 'short', day: 'numeric',
    });
}

export default function SupplierQuotesPage() {
    const router = useRouter();
    const { rfqs, loading, error } = useSupplierRfqs();

    return (
        <Stack gap="xl">
            <Group justify="space-between">
                <Title order={2} fw={800} style={{ fontSize: '28px', color: '#1e293b' }}>
                    Quote Requests
                </Title>
            </Group>

            <Paper withBorder p="xl" radius="md" style={{ backgroundColor: '#ffffff' }}>
                {loading && (
                    <Group justify="center" py="xl">
                        <Loader />
                    </Group>
                )}

                {error && (
                    <Alert icon={<MdWarning size={20} />} color="red" title="Error">
                        {error}
                    </Alert>
                )}

                {!loading && !error && rfqs.length === 0 && (
                    <Text c="dimmed" ta="center" py="xl">
                        No quote requests yet. New RFQs from buyers will appear here.
                    </Text>
                )}

                {!loading && !error && rfqs.length > 0 && (
                    <Table verticalSpacing="md" highlightOnHover>
                        <Table.Thead>
                            <Table.Tr>
                                <Table.Th>RFQ Number</Table.Th>
                                <Table.Th>Items</Table.Th>
                                <Table.Th>Status</Table.Th>
                                <Table.Th>Received</Table.Th>
                                <Table.Th>Deadline</Table.Th>
                                <Table.Th></Table.Th>
                            </Table.Tr>
                        </Table.Thead>
                        <Table.Tbody>
                            {rfqs.map(rfq => (
                                <Table.Tr key={rfq.id}>
                                    <Table.Td>
                                        <Text fw={600}>{rfq.rfqNumber}</Text>
                                    </Table.Td>
                                    <Table.Td>{rfq.itemCount}</Table.Td>
                                    <Table.Td>
                                        <Badge color={statusColors[rfq.status]} variant="light">
                                            {rfq.status}
                                        </Badge>
                                    </Table.Td>
                                    <Table.Td>{formatDate(rfq.createdAt)}</Table.Td>
                                    <Table.Td>{formatDate(rfq.deadline)}</Table.Td>
                                    <Table.Td>
                                        <Button
                                            size="xs"
                                            variant="light"
                                            leftSection={<MdVisibility size={14} />}
                                            onClick={() => router.push(`/supplier/quotes/${rfq.id}`)}
                                        >
                                            {rfq.status === 'PENDING' ? 'Respond' : 'View'}
                                        </Button>
                                    </Table.Td>
                                </Table.Tr>
                            ))}
                        </Table.Tbody>
                    </Table>
                )}
            </Paper>
        </Stack>
    );
}