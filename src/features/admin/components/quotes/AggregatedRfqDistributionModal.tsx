/**
 * Aggregated RFQ Distribution Modal
 *
 * Mirror of `RfqDistributionModal` for the aggregated flow. Same alert
 * banner / supplier list / message textarea / button placement.
 *
 * Supports BOTH:
 *   - single product  -> pass `product`  (one line item)  [unchanged]
 *   - many products    -> pass `products` (combined RFQ, multiple line items)
 *
 * Either way it submits ONE `aggregatedRfqApi.createAggregatedRfq()` call,
 * because `CreateAggregatedRfqBody.lineItems` is already an array.
 */

'use client';

import { useState } from 'react';
import {
    Modal,
    Button,
    Checkbox,
    Textarea,
    Group,
    Alert,
    Stack,
    Text,
    Badge,
    Table,
} from '@mantine/core';
import { MdPeople, MdInfo } from 'react-icons/md';
import { aggregatedRfqApi } from '../../../../lib/api/aggregatedRfqApi';
import { formatProductIdentity, formatQuoteDate } from '../../helpers/quoteHelpers';
import type {
    AggregatableGroup,
    CreateAggregatedRfqBody,
} from '../../types/admin.types';
import styles from './QuoteModals.module.scss';

interface AggregatedSupplier {
    id: string;
    name: string;
    rating?: number | string | null;
    avgResponseTime?: string;
}

interface Props {
    opened: boolean;
    onClose: () => void;
    /** Called after a successful create; parent uses this to navigate / refetch. */
    onDistributed: (rfqId: string, rfqNumber: string) => void;
    /** Single product (back-compat — used by the product detail page). */
    product?: AggregatableGroup;
    /** Multiple products — produces ONE combined RFQ with multiple line items. */
    products?: AggregatableGroup[];
    availableSuppliers: AggregatedSupplier[];
}

export default function AggregatedRfqDistributionModal({
    opened,
    onClose,
    onDistributed,
    product,
    products,
    availableSuppliers,
}: Props) {
    const [selectedSuppliers, setSelectedSuppliers] = useState<string[]>([]);
    const [message, setMessage] = useState('');
    const [errors, setErrors] = useState<string[]>([]);
    const [submitting, setSubmitting] = useState(false);

    // Normalise to a single list, whichever prop was provided.
    const items: AggregatableGroup[] =
        products && products.length > 0
            ? products
            : product
              ? [product]
              : [];
    const isCombined = items.length > 1;

    const totalUnits = items.reduce((sum, p) => sum + p.totalQuantity, 0);
    const totalCustomers = new Set(
        items.flatMap((p) =>
            p.contributors.map((c) => c.customerEmail ?? c.quoteLineItemId),
        ),
    ).size;

    const handleSupplierToggle = (supplierId: string) => {
        setSelectedSuppliers((prev) =>
            prev.includes(supplierId)
                ? prev.filter((id) => id !== supplierId)
                : [...prev, supplierId],
        );
    };

    const handleSelectAllSuppliers = () => {
        if (selectedSuppliers.length === availableSuppliers.length) {
            setSelectedSuppliers([]);
        } else {
            setSelectedSuppliers(availableSuppliers.map((s) => s.id));
        }
    };

    const handleSubmit = async () => {
        const validationErrors: string[] = [];
        if (items.length === 0) {
            validationErrors.push('No products selected');
        }
        if (selectedSuppliers.length === 0) {
            validationErrors.push('Select at least one supplier');
        }
        if (validationErrors.length > 0) {
            setErrors(validationErrors);
            return;
        }

        // One line item per selected product — combined into a single RFQ.
        const body: CreateAggregatedRfqBody = {
            lineItems: items.map((p) => ({
                catalogItemId: p.catalogItemId,
                partNumber: p.partNumber,
                partName: p.partName,
                allocations: p.contributors.map((c) => ({
                    quoteLineItemId: c.quoteLineItemId,
                    quantity: c.quantity,
                })),
            })),
            supplierIds: selectedSuppliers,
            notes: message.trim() || undefined,
            // Default: 14 days from now, mirroring the per-quote modal
            deadline: new Date(
                Date.now() + 14 * 24 * 60 * 60 * 1000,
            ).toISOString(),
        };

        setErrors([]);
        setSubmitting(true);
        try {
            const rfq = await aggregatedRfqApi.createAggregatedRfq(body);
            onDistributed(rfq.id, rfq.rfqNumber);
            handleClose();
        } catch (err) {
            setErrors([
                err instanceof Error ? err.message : 'Failed to distribute RFQ',
            ]);
        } finally {
            setSubmitting(false);
        }
    };

    const handleClose = () => {
        setSelectedSuppliers([]);
        setMessage('');
        setErrors([]);
        onClose();
    };

    return (
        <Modal
            opened={opened}
            onClose={handleClose}
            title={isCombined ? 'Distribute Combined RFQ' : 'Distribute Aggregated RFQ'}
            size="lg"
            centered
        >
            <div className={styles.modalContent}>
                <Alert icon={<MdInfo size={20} />} color="blue" variant="light" mb="md">
                    {isCombined ? (
                        <>
                            Sending <strong>one combined RFQ</strong> for{' '}
                            <strong>{items.length} products</strong> — {totalUnits} units
                            across {totalCustomers} customer
                            {totalCustomers === 1 ? '' : 's'}.
                        </>
                    ) : (
                        <>
                            Sending RFQ for{' '}
                            <strong>{formatProductIdentity(items[0])}</strong> —{' '}
                            {items[0].totalQuantity} units across{' '}
                            {items[0].contributors.length} customer
                            {items[0].contributors.length === 1 ? '' : 's'}.
                        </>
                    )}
                </Alert>

                {/* Per-product customer breakdown — read-only confirmation */}
                {items.map((p) => (
                    <div className={styles.section} key={p.groupKey}>
                        <Group justify="space-between" mb="sm">
                            <Text fw={600}>
                                {isCombined
                                    ? formatProductIdentity(p)
                                    : 'Customer Breakdown'}
                            </Text>
                            <Badge color="grape" variant="light">
                                {p.contributors.length} customer
                                {p.contributors.length === 1 ? '' : 's'}
                                {isCombined ? ` · ${p.totalQuantity} units` : ''}
                            </Badge>
                        </Group>
                        <Table className={styles.table}>
                            <Table.Thead>
                                <Table.Tr>
                                    <Table.Th>Customer</Table.Th>
                                    <Table.Th>Quote Number</Table.Th>
                                    <Table.Th>Quantity</Table.Th>
                                    <Table.Th>Requested</Table.Th>
                                </Table.Tr>
                            </Table.Thead>
                            <Table.Tbody>
                                {p.contributors.map((c) => (
                                    <Table.Tr key={c.quoteLineItemId}>
                                        <Table.Td>
                                            <div>
                                                <Text size="sm" fw={500}>
                                                    {c.customerName ?? '-'}
                                                </Text>
                                                <Text size="xs" c="dimmed">
                                                    {c.customerEmail}
                                                </Text>
                                            </div>
                                        </Table.Td>
                                        <Table.Td>
                                            <Text size="sm">{c.quoteNumber}</Text>
                                        </Table.Td>
                                        <Table.Td>
                                            <Badge variant="outline">{c.quantity} units</Badge>
                                        </Table.Td>
                                        <Table.Td>
                                            <Text size="sm" c="dimmed">
                                                {formatQuoteDate(c.requestedAt)}
                                            </Text>
                                        </Table.Td>
                                    </Table.Tr>
                                ))}
                            </Table.Tbody>
                        </Table>
                    </div>
                ))}

                {/* Supplier Selection — identical layout to existing modal */}
                <div className={styles.section}>
                    <Group justify="space-between" mb="sm">
                        <Text fw={600}>
                            Available Suppliers ({availableSuppliers.length})
                        </Text>
                        {availableSuppliers.length > 0 && (
                            <Button
                                size="xs"
                                variant="subtle"
                                onClick={handleSelectAllSuppliers}
                            >
                                {selectedSuppliers.length === availableSuppliers.length
                                    ? 'Deselect All'
                                    : 'Select All'}
                            </Button>
                        )}
                    </Group>
                    {availableSuppliers.length > 0 ? (
                        <Stack gap="xs" className={styles.supplierList}>
                            {availableSuppliers.map((supplier) => (
                                <Checkbox
                                    key={supplier.id}
                                    checked={selectedSuppliers.includes(supplier.id)}
                                    onChange={() => handleSupplierToggle(supplier.id)}
                                    label={
                                        <div className={styles.supplierLabel}>
                                            <Group gap="xs">
                                                <Text size="sm" fw={500}>
                                                    {supplier.name}
                                                </Text>
                                                {supplier.rating != null && (
                                                    <Badge size="sm" variant="light" color="yellow">
                                                        ⭐ Rating:{' '}
                                                        {Number(supplier.rating).toFixed(1)}
                                                    </Badge>
                                                )}
                                            </Group>
                                            {supplier.avgResponseTime && (
                                                <Text size="xs" c="dimmed">
                                                    Avg response: {supplier.avgResponseTime}
                                                </Text>
                                            )}
                                        </div>
                                    }
                                />
                            ))}
                        </Stack>
                    ) : (
                        <Alert color="gray" variant="light">
                            No approved suppliers available. Please ensure suppliers have
                            completed KYC.
                        </Alert>
                    )}
                </div>

                {/* Optional Message — same as existing modal */}
                <Textarea
                    label="Message to Suppliers (Optional)"
                    placeholder="Add any special instructions or requirements..."
                    value={message}
                    onChange={(e) => setMessage(e.currentTarget.value)}
                    minRows={3}
                    maxRows={5}
                    maxLength={1000}
                    description={`${message.length}/1000 characters`}
                />

                {errors.length > 0 && (
                    <div className={styles.errors}>
                        {errors.map((error, index) => (
                            <p key={index} className={styles.error}>
                                {error}
                            </p>
                        ))}
                    </div>
                )}

                <Group justify="flex-end" mt="xl">
                    <Button
                        variant="subtle"
                        onClick={handleClose}
                        disabled={submitting}
                    >
                        Cancel
                    </Button>
                    <Button
                        leftSection={<MdPeople size={18} />}
                        color="blue"
                        onClick={handleSubmit}
                        loading={submitting}
                    >
                        Distribute RFQ
                    </Button>
                </Group>
            </div>
        </Modal>
    );
}
