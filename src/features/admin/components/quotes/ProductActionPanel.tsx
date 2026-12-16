/**
 * Product Action Panel Component (right panel)
 *
 * Mirrors `QuoteActionPanel`: status card, quick stats, status timeline,
 * action buttons. Behaves differently per lifecycle state.
 */

'use client';

import {
    Badge,
    Button,
    Paper,
    Text,
    Timeline,
    Stack,
    Group,
    Alert,
} from '@mantine/core';
import {
    MdCheckCircle,
    MdPeople,
    MdShoppingCart,
    MdInventory2,
    MdAttachMoney,
} from 'react-icons/md';
import {
    formatProductStatus,
    getProductStatusColor,
    getProductStatusDescription,
    getProductNextAction,
    canDistributeProductRfq,
    type ProductStatus,
    type UnifiedProductView,
} from '../../helpers/quoteHelpers';
import { formatCurrency } from '../../helpers/quoteHelpers';
import type { AggregatedRfqDetail } from '../../types/admin.types';
import styles from './QuoteActionPanel.module.scss';

interface Props {
    product: UnifiedProductView;
    status: ProductStatus;
    rfq?: AggregatedRfqDetail | null;
    onDistributeRfq?: () => void;
    distributing?: boolean;
}

export default function ProductActionPanel({
    product,
    status,
    rfq,
    onDistributeRfq,
    distributing,
}: Props) {
    const line = rfq?.lineItems[0];
    const responseCount = line?.responses.length ?? 0;
    const winner = line?.responses.find(
        (r) => r.supplierId === line?.selectedSupplierId,
    );

    return (
        <div className={styles.actionPanel}>
            {/* ── Status Card ─────────────────────────────────────────────── */}
            <Paper className={styles.section}>
                <div className={styles.header}>
                    <h3>Product Status</h3>
                    <Badge color={getProductStatusColor(status)} size="lg">
                        {formatProductStatus(status)}
                    </Badge>
                </div>
                <Text size="sm" c="dimmed" mt="xs">
                    {getProductStatusDescription(status)}
                </Text>
            </Paper>

            {/* ── Quick Stats ─────────────────────────────────────────────── */}
            <Paper className={styles.section}>
                <h3>Quick Stats</h3>
                <Stack gap="md" mt="md">
                    <Group justify="space-between">
                        <Group gap="xs">
                            <MdInventory2 size={18} className={styles.icon} />
                            <Text size="sm">Total Quantity</Text>
                        </Group>
                        <Text size="sm" fw={700} c="blue">
                            {product.totalQuantity} units
                        </Text>
                    </Group>

                    <Group justify="space-between">
                        <Group gap="xs">
                            <MdPeople size={18} className={styles.icon} />
                            <Text size="sm">Customers</Text>
                        </Group>
                        <Badge color="grape" variant="light">
                            {product.contributors.length}
                        </Badge>
                    </Group>

                    {rfq && (
                        <Group justify="space-between">
                            <Group gap="xs">
                                <MdShoppingCart size={18} className={styles.icon} />
                                <Text size="sm">RFQ Number</Text>
                            </Group>
                            <Text size="xs" fw={600}>
                                {rfq.rfqNumber}
                            </Text>
                        </Group>
                    )}

                    {rfq && rfq.suppliers.length > 0 && (
                        <Group justify="space-between">
                            <Group gap="xs">
                                <MdPeople size={18} className={styles.icon} />
                                <Text size="sm">Suppliers Contacted</Text>
                            </Group>
                            <Badge color="blue" variant="light">
                                {rfq.suppliers.length}
                            </Badge>
                        </Group>
                    )}

                    {rfq && responseCount > 0 && (
                        <Group justify="space-between">
                            <Group gap="xs">
                                <MdPeople size={18} className={styles.icon} />
                                <Text size="sm">Responses Received</Text>
                            </Group>
                            <Badge color="purple" variant="light">
                                {responseCount}
                            </Badge>
                        </Group>
                    )}

                    {(status === 'FINALIZED' || status === 'DELIVERED') &&
                        line?.adminFinalPrice && (
                            <Group justify="space-between">
                                <Group gap="xs">
                                    <MdAttachMoney size={18} className={styles.icon} />
                                    <Text size="sm">Final Price</Text>
                                </Group>
                                <Text size="sm" fw={700} c="cyan">
                                    {formatCurrency(line.adminFinalPrice)}
                                </Text>
                            </Group>
                        )}
                </Stack>
            </Paper>

            {/* ── Compact Response List (RESPONDED state) ─────────────────── */}
            {status === 'RESPONDED' && line && line.responses.length > 0 && (
                <Paper className={styles.section}>
                    <h3>Top Responses</h3>
                    <Stack gap="sm" mt="md">
                        {[...line.responses]
                            .sort((a, b) => {
                                const ap = parseFloat(a.unitPrice ?? 'Infinity');
                                const bp = parseFloat(b.unitPrice ?? 'Infinity');
                                return ap - bp;
                            })
                            .slice(0, 3)
                            .map((r, idx) => (
                                <Paper
                                    key={r.id}
                                    p="xs"
                                    withBorder
                                    style={{
                                        borderColor:
                                            idx === 0 && r.isAvailable
                                                ? 'var(--mantine-color-green-4)'
                                                : undefined,
                                    }}
                                >
                                    <Group justify="space-between" mb={4}>
                                        <Text size="sm" fw={500}>
                                            {r.supplier.businessName ?? '—'}
                                        </Text>
                                        {idx === 0 && r.isAvailable && (
                                            <Badge color="green" size="xs">
                                                Cheapest
                                            </Badge>
                                        )}
                                    </Group>
                                    <Group gap="md">
                                        <Text size="xs" c="dimmed">
                                            {r.unitPrice
                                                ? `${formatCurrency(r.unitPrice)}/unit`
                                                : 'No price'}
                                        </Text>
                                        {r.leadTimeDays != null && (
                                            <Text size="xs" c="dimmed">
                                                {r.leadTimeDays} days
                                            </Text>
                                        )}
                                        {!r.isAvailable && (
                                            <Badge color="red" variant="light" size="xs">
                                                Unavailable
                                            </Badge>
                                        )}
                                    </Group>
                                </Paper>
                            ))}
                    </Stack>
                </Paper>
            )}

            {/* ── Selected Supplier Summary (FINALIZED / DELIVERED) ───────── */}
            {(status === 'FINALIZED' || status === 'DELIVERED') && winner && (
                <Paper className={styles.section}>
                    <h3>Selected Supplier</h3>
                    <Stack gap="xs" mt="md">
                        <Text fw={500}>{winner.supplier.businessName ?? '—'}</Text>
                        {winner.unitPrice && (
                            <Text size="sm" c="dimmed">
                                Supplier price: {formatCurrency(winner.unitPrice)}/unit
                            </Text>
                        )}
                        {winner.leadTimeDays != null && (
                            <Text size="sm" c="dimmed">
                                Lead time: {winner.leadTimeDays} days
                            </Text>
                        )}
                    </Stack>
                </Paper>
            )}

            {/* ── Status Timeline ─────────────────────────────────────────── */}
            <Paper className={styles.section}>
                <h3>Status Timeline</h3>
                <Timeline
                    active={timelineActiveIndex(status)}
                    bulletSize={24}
                    lineWidth={2}
                    mt="md"
                >
                    <Timeline.Item
                        bullet={<MdCheckCircle size={14} />}
                        title="Product Identified"
                        color="blue"
                    >
                        <Text size="xs" c="dimmed">
                            Aggregated demand across customer quotes
                        </Text>
                    </Timeline.Item>

                    <Timeline.Item
                        bullet={<MdCheckCircle size={14} />}
                        title="RFQ Distributed"
                        color={
                            status === 'PENDING'
                                ? 'gray'
                                : 'blue'
                        }
                    >
                        <Text size="xs" c="dimmed">
                            {status === 'PENDING'
                                ? 'Not yet sent to suppliers'
                                : 'Sent to suppliers'}
                        </Text>
                    </Timeline.Item>

                    <Timeline.Item
                        bullet={<MdCheckCircle size={14} />}
                        title="Suppliers Responded"
                        color={
                            status === 'PENDING' || status === 'RFQ_SENT'
                                ? 'gray'
                                : 'purple'
                        }
                    >
                        <Text size="xs" c="dimmed">
                            {status === 'PENDING' || status === 'RFQ_SENT'
                                ? 'Waiting for supplier responses'
                                : `${responseCount} response${responseCount === 1 ? '' : 's'} received`}
                        </Text>
                    </Timeline.Item>

                    <Timeline.Item
                        bullet={<MdCheckCircle size={14} />}
                        title="Pricing Finalized"
                        color={
                            status === 'FINALIZED' || status === 'DELIVERED'
                                ? 'cyan'
                                : 'gray'
                        }
                    >
                        <Text size="xs" c="dimmed">
                            {status === 'FINALIZED' || status === 'DELIVERED'
                                ? 'Admin set final pricing'
                                : 'Pending admin pricing'}
                        </Text>
                    </Timeline.Item>

                    <Timeline.Item
                        bullet={<MdCheckCircle size={14} />}
                        title="Customer Quotes Delivered"
                        color={status === 'DELIVERED' ? 'teal' : 'gray'}
                    >
                        <Text size="xs" c="dimmed">
                            {status === 'DELIVERED'
                                ? 'All customers received final quotes'
                                : 'Pending delivery'}
                        </Text>
                    </Timeline.Item>
                </Timeline>
            </Paper>

            {/* ── Actions ─────────────────────────────────────────────────── */}
            <Paper className={styles.section}>
                <h3>Actions</h3>
                <Text size="sm" c="dimmed" mb="md">
                    {getProductNextAction(status)}
                </Text>

                <Stack gap="sm">
                    {canDistributeProductRfq(status) && (
                        <Button
                            fullWidth
                            leftSection={<MdPeople size={18} />}
                            onClick={onDistributeRfq}
                            loading={distributing}
                            color="blue"
                        >
                            Distribute RFQ
                        </Button>
                    )}

                    {status === 'RFQ_SENT' && (
                        <Alert color="blue" variant="light">
                            Waiting for suppliers to respond. Check back later or refresh
                            this page.
                        </Alert>
                    )}

                    {status === 'RESPONDED' && (
                        <Alert color="purple" variant="light">
                            Review supplier responses on the left and finalize pricing
                            below.
                        </Alert>
                    )}

                    {status === 'FINALIZED' && (
                        <Alert color="cyan" variant="light">
                            Customer quotes are being delivered.
                        </Alert>
                    )}

                    {status === 'DELIVERED' && (
                        <Alert color="teal" variant="light">
                            All customer quotes delivered.
                        </Alert>
                    )}
                </Stack>
            </Paper>
        </div>
    );
}

function timelineActiveIndex(status: ProductStatus): number {
    switch (status) {
        case 'PENDING':
            return 0;
        case 'RFQ_SENT':
            return 1;
        case 'RESPONDED':
            return 2;
        case 'FINALIZED':
            return 3;
        case 'DELIVERED':
            return 4;
    }
}
