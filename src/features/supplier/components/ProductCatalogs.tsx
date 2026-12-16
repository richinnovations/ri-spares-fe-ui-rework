'use client';

import { Title, Paper, Table, Stack, Text, Center, Loader } from '@mantine/core';
import { useSupplierCatalog } from '@/features/supplier/hooks/useSupplierCatalog';

export default function ProductCatalogs() {
    const { data: products = [], isLoading: loading } = useSupplierCatalog();

    if (loading) {
        return <Center h={200}><Loader /></Center>;
    }

    return (
        <Stack gap="xl">
            <Title order={2} fw={800} style={{ fontSize: '28px', color: '#1e293b' }}>Product Catalogs</Title>

            <Paper withBorder p="lg" radius="md" style={{ backgroundColor: '#ffffff' }}>
                {products.length === 0 ? (
                    <Center h={100}><Text c="dimmed">No products found in catalog.</Text></Center>
                ) : (
                    <Table highlightOnHover withRowBorders={false} style={{ borderCollapse: 'separate', borderSpacing: '0 8px' }}>
                        <Table.Thead style={{ backgroundColor: '#f8fafc' }}>
                            <Table.Tr>
                                <Table.Th style={{ borderRadius: '8px 0 0 8px', padding: '12px', color: '#2563eb' }}>Part Number</Table.Th>
                                <Table.Th style={{ color: '#2563eb' }}>Display Name</Table.Th>
                                <Table.Th style={{ color: '#2563eb' }}>Price</Table.Th>
                                <Table.Th style={{ color: '#2563eb' }}>Condition</Table.Th>
                                <Table.Th style={{ borderRadius: '0 8px 8px 0', color: '#2563eb' }}>Type</Table.Th>
                            </Table.Tr>
                        </Table.Thead>
                        <Table.Tbody>
                            {products.map((prod, idx) => (
                                <Table.Tr key={prod.id || idx} style={{ backgroundColor: '#fff', borderBottom: '1px solid #f1f5f9' }}>
                                    <Table.Td style={{ padding: '16px 12px', fontSize: '14px', color: '#1e293b' }}>
                                        {prod.partNumber || '—'}
                                    </Table.Td>
                                    <Table.Td style={{ padding: '16px 12px', fontSize: '14px', color: '#1e293b' }}>
                                        {prod.partNumber || 'Unknown Title'}
                                    </Table.Td>
                                    <Table.Td style={{ fontSize: '14px', fontWeight: 600 }}>
                                        ${Number(prod.listPrice || 0).toFixed(2)}
                                    </Table.Td>
                                    <Table.Td style={{ fontSize: '14px', color: '#64748b' }}>
                                        {prod.condition || '—'}
                                    </Table.Td>
                                    <Table.Td style={{ fontSize: '14px', color: '#64748b' }}>
                                        {prod.partType || '—'}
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
