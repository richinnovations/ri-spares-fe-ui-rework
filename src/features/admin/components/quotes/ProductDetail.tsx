/**
 * Product Detail Component (left panel)
 *
 * Renders cards conditionally based on lifecycle state:
 *   - Always: Product Information, Customer Breakdown
 *   - RFQ_SENT+:  RFQ Information
 *   - RESPONDED+: Supplier Responses (full table)
 *   - RESPONDED:  Inline Finalize Pricing form
 *   - FINALIZED+: Final Pricing summary
 */

'use client';

import { useEffect, useState } from 'react';
import {
    Table,
    Badge,
    Card,
    Group,
    Radio,
    NumberInput,
    Textarea,
    Button,
    Stack,
    Text,
    Alert,
    Checkbox,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { MdAttachMoney, MdCheckCircle } from 'react-icons/md';
import {
    formatQuoteDate,
    formatQuoteDateTime,
    formatCurrency,
    type ProductStatus,
    type UnifiedProductView,
    canFinalizeProductPricing,
} from '../../helpers/quoteHelpers';
import { useFinalizeAggregatedRfq } from '../../hooks/useFinalizeAggregatedRfq';
import type {
    AggregatedRfqDetail,
    AllocationLineResult,
    FinalizeAggregatedRfqBody,
} from '../../types/admin.types';
import styles from './QuoteDetail.module.scss'; // ← reuse existing SCSS
import { aggregatedRfqApi } from '@/lib/api/aggregatedRfqApi';

interface Props {
    product: UnifiedProductView;
    status: ProductStatus;
    /** Present once an RFQ has been distributed for this product. */
    rfq?: AggregatedRfqDetail | null;
    onFinalized?: () => void;
}

export default function ProductDetail({
    product,
    status,
    rfq,
    onFinalized,
}: Props) {
    return (
        <div className={styles.quoteDetail}>
            <ProductInfoCard product={product} />
            <CustomerBreakdownCard product={product} />

            {rfq && status !== 'PENDING' && <RfqInformationCard rfq={rfq} />}

            {rfq && (status === 'RESPONDED' || status === 'FINALIZED' || status === 'DELIVERED') && (
                <SupplierResponsesCard rfq={rfq} status={status} />
            )}

            {rfq && canFinalizeProductPricing(status) && (
                <InlineFinalizeForm
                    rfq={rfq}
                    onFinalized={onFinalized}
                />
            )}

            {rfq && (status === 'FINALIZED' || status === 'DELIVERED') && (
                <FinalPricingCard product={product} rfq={rfq} />
            )}
        </div>
    );
}

// ── Product Information ─────────────────────────────────────────────────────
function ProductInfoCard({ product }: { product: UnifiedProductView }) {
    return (
        <Card className={styles.section}>
            <h3>Product Information</h3>
            <div className={styles.infoGrid}>
                <div className={styles.infoItem}>
                    <span className={styles.label}>Part Number:</span>
                    <span className={styles.value}>{product.partNumber ?? '-'}</span>
                </div>
                <div className={styles.infoItem}>
                    <span className={styles.label}>Part Name:</span>
                    <span className={styles.value}>{product.partName ?? '-'}</span>
                </div>
                <div className={styles.infoItem}>
                    <span className={styles.label}>Total Quantity:</span>
                    <span className={styles.value}>{product.totalQuantity} units</span>
                </div>
                <div className={styles.infoItem}>
                    <span className={styles.label}>Customer Count:</span>
                    <span className={styles.value}>{product.contributors.length}</span>
                </div>
                <div className={styles.infoItem}>
                    <span className={styles.label}>Source:</span>
                    <Badge
                        color={product.catalogItemId ? 'teal' : 'orange'}
                        variant="light"
                    >
                        {product.catalogItemId ? 'Catalog' : 'Off-catalog'}
                    </Badge>
                </div>
            </div>
        </Card>
    );
}

// ── Customer Breakdown ──────────────────────────────────────────────────────
function CustomerBreakdownCard({ product }: { product: UnifiedProductView }) {
    return (
        <Card className={styles.section}>
            <Group justify="space-between" mb="md">
                <h3>Customer Breakdown</h3>
                <Badge color="grape" variant="light">
                    {product.contributors.length} customer
                    {product.contributors.length === 1 ? '' : 's'}
                </Badge>
            </Group>
            <div className={styles.tableContainer}>
                <Table className={styles.table}>
                    <Table.Thead>
                        <Table.Tr>
                            <Table.Th>Customer Name</Table.Th>
                            <Table.Th>Email</Table.Th>
                            <Table.Th>Quote Number</Table.Th>
                            <Table.Th>Quantity</Table.Th>
                            <Table.Th>Requested</Table.Th>
                        </Table.Tr>
                    </Table.Thead>
                    <Table.Tbody>
                        {product.contributors.map((c) => (
                            <Table.Tr key={c.quoteLineItemId}>
                                <Table.Td>
                                    <span className={styles.partNumber}>
                                        {c.customerName ?? 'N/A'}
                                    </span>
                                </Table.Td>
                                <Table.Td>{c.customerEmail}</Table.Td>
                                <Table.Td>
                                    <span className={styles.partNumber}>{c.quoteNumber}</span>
                                </Table.Td>
                                <Table.Td>
                                    <Badge variant="outline">{c.quantity} units</Badge>
                                </Table.Td>
                                <Table.Td>
                                    {c.requestedAt ? formatQuoteDate(c.requestedAt) : '-'}
                                </Table.Td>
                            </Table.Tr>
                        ))}
                    </Table.Tbody>
                </Table>
            </div>
        </Card>
    );
}

// ── RFQ Information ─────────────────────────────────────────────────────────
function RfqInformationCard({ rfq }: { rfq: AggregatedRfqDetail }) {
    return (
        <Card className={styles.section}>
            <h3>RFQ Information</h3>
            <div className={styles.infoGrid}>
                <div className={styles.infoItem}>
                    <span className={styles.label}>RFQ Number:</span>
                    <span className={styles.value}>{rfq.rfqNumber}</span>
                </div>
                <div className={styles.infoItem}>
                    <span className={styles.label}>Sent At:</span>
                    <span className={styles.value}>
                        {rfq.sentAt
                            ? formatQuoteDateTime(rfq.sentAt)
                            : formatQuoteDateTime(rfq.createdAt)}
                    </span>
                </div>
                <div className={styles.infoItem}>
                    <span className={styles.label}>Deadline:</span>
                    <span className={styles.value}>
                        {rfq.deadline ? formatQuoteDateTime(rfq.deadline) : 'No deadline'}
                    </span>
                </div>
                <div className={styles.infoItem}>
                    <span className={styles.label}>Suppliers Contacted:</span>
                    <span className={styles.value}>{rfq.suppliers.length}</span>
                </div>
                {rfq.notes && (
                    <div className={styles.infoItem} style={{ gridColumn: '1 / -1' }}>
                        <span className={styles.label}>Notes:</span>
                        <span className={styles.value}>{rfq.notes}</span>
                    </div>
                )}
            </div>
        </Card>
    );
}

// ── Supplier Responses (full table) ─────────────────────────────────────────
function SupplierResponsesCard({
    rfq,
    status,
}: {
    rfq: AggregatedRfqDetail;
    status: ProductStatus;
}) {
    const line = rfq.lineItems[0];
    if (!line) return null;

    // Cheapest available supplier (for the badge)
    const available = line.responses.filter((r) => r.isAvailable && r.unitPrice);
    const cheapest = available.length
        ? available.reduce((min, r) =>
              parseFloat(r.unitPrice ?? '0') < parseFloat(min.unitPrice ?? '0')
                  ? r
                  : min,
          )
        : null;

    return (
        <Card className={styles.section}>
            <Group justify="space-between" mb="md">
                <h3>Supplier Responses</h3>
                <Badge color="purple" variant="light">
                    {line.responses.length} response
                    {line.responses.length === 1 ? '' : 's'}
                </Badge>
            </Group>

            {line.responses.length === 0 ? (
                <Alert color="yellow">No supplier responses yet.</Alert>
            ) : (
                <div className={styles.tableContainer}>
                    <Table className={styles.table} highlightOnHover>
                        <Table.Thead>
                            <Table.Tr>
                                <Table.Th>Supplier</Table.Th>
                                <Table.Th>Unit Price</Table.Th>
                                <Table.Th>Lead Time</Table.Th>
                                <Table.Th>Available</Table.Th>
                                <Table.Th>Notes</Table.Th>
                                <Table.Th>Responded</Table.Th>
                            </Table.Tr>
                        </Table.Thead>
                        <Table.Tbody>
                            {line.responses.map((r) => {
                                const isCheapest = cheapest?.id === r.id;
                                const isWinner =
                                    line.selectedSupplierId === r.supplierId;
                                return (
                                    <Table.Tr key={r.id}>
                                        <Table.Td>
                                            <Group gap="xs">
                                                <Text fw={500}>
                                                    {r.supplier.businessName ?? '—'}
                                                </Text>
                                                {isWinner && (
                                                    <Badge color="green" size="xs">
                                                        Selected
                                                    </Badge>
                                                )}
                                                {isCheapest && !isWinner && (
                                                    <Badge color="blue" size="xs">
                                                        Cheapest
                                                    </Badge>
                                                )}
                                            </Group>
                                        </Table.Td>
                                        <Table.Td>
                                            {r.unitPrice ? formatCurrency(r.unitPrice) : '—'}
                                        </Table.Td>
                                        <Table.Td>
                                            {r.leadTimeDays != null
                                                ? `${r.leadTimeDays} days`
                                                : '—'}
                                        </Table.Td>
                                        <Table.Td>
                                            {r.isAvailable ? (
                                                <Badge color="green" variant="light" size="sm">
                                                    Yes
                                                </Badge>
                                            ) : (
                                                <Badge color="red" variant="light" size="sm">
                                                    No
                                                </Badge>
                                            )}
                                        </Table.Td>
                                        <Table.Td>
                                            <Text size="xs" c="dimmed" lineClamp={2}>
                                                {r.notes ?? '—'}
                                            </Text>
                                        </Table.Td>
                                        <Table.Td>
                                            <Text size="xs" c="dimmed">
                                                {formatQuoteDate(r.respondedAt)}
                                            </Text>
                                        </Table.Td>
                                    </Table.Tr>
                                );
                            })}
                        </Table.Tbody>
                    </Table>
                </div>
            )}
        </Card>
    );
}

// ── Inline Finalize Form (multi-supplier allocation) ────────────────────────
function InlineFinalizeForm({
    rfq,
    onFinalized,
}: {
    rfq: AggregatedRfqDetail;
    onFinalized?: () => void;
}) {
    const line = rfq.lineItems[0];
    const { finalize, finalizing } = useFinalizeAggregatedRfq();

    const [picked, setPicked] = useState<string[]>([]);
    const [preview, setPreview] = useState<AllocationLineResult | null>(null);
    const [previewing, setPreviewing] = useState(false);
    const [finalPrice, setFinalPrice] = useState<number | string>('');
    const [adminNotes, setAdminNotes] = useState('');

    // Re-run preview whenever the picked suppliers change.
    useEffect(() => {
        if (!line || picked.length === 0) {
            setPreview(null);
            return;
        }
        let cancelled = false;
        setPreviewing(true);
        aggregatedRfqApi
            .previewAllocation({
                aggregatedRfqId: rfq.id,
                lines: [{ rfqLineItemId: line.id, supplierIds: picked }],
            })
            .then((res) => {
                if (cancelled) return;
                const result = res.lines[0] ?? null;
                setPreview(result);
                // Pre-fill final price with the computed effective price (admin can change).
                if (result) setFinalPrice(result.effectivePrice.toFixed(2));
            })
            .catch(() => {
                if (!cancelled) setPreview(null);
            })
            .finally(() => {
                if (!cancelled) setPreviewing(false);
            });
        return () => {
            cancelled = true;
        };
    }, [picked, line, rfq.id]);

    if (!line) return null;

    const availableResponses = line.responses.filter(
        (r) => r.isAvailable && r.unitPrice,
    );

    const toggle = (supplierId: string) => {
        setPicked((prev) =>
            prev.includes(supplierId)
                ? prev.filter((id) => id !== supplierId)
                : [...prev, supplierId],
        );
    };

    const handleSubmit = async () => {
        if (picked.length === 0) {
            notifications.show({
                title: 'Pick at least one supplier',
                message: 'Select the suppliers to fill this order.',
                color: 'red',
            });
            return;
        }
        const priceNum = parseFloat(String(finalPrice));
        if (Number.isNaN(priceNum) || priceNum <= 0) {
            notifications.show({
                title: 'Invalid price',
                message: 'Set a positive final price per unit.',
                color: 'red',
            });
            return;
        }

        const body: FinalizeAggregatedRfqBody = {
            aggregatedRfqId: rfq.id,
            lines: [
                {
                    rfqLineItemId: line.id,
                    supplierIds: picked,
                    adminFinalPrice: priceNum.toFixed(2),
                },
            ],
            adminNotes: adminNotes || undefined,
        };

        try {
            await finalize(body);
            notifications.show({
                title: 'RFQ Finalized',
                message: 'Customer quotes are being delivered.',
                color: 'green',
            });
            onFinalized?.();
        } catch (err) {
            notifications.show({
                title: 'Finalization failed',
                message: err instanceof Error ? err.message : 'Unknown error',
                color: 'red',
            });
        }
    };

    if (availableResponses.length === 0) {
        return (
            <Card className={styles.section}>
                <h3>Finalize Pricing</h3>
                <Alert color="yellow" mt="sm">
                    No available supplier responses yet. Wait for at least one supplier
                    to confirm availability before finalizing.
                </Alert>
            </Card>
        );
    }

    return (
        <Card className={styles.section}>
            <h3>Finalize Pricing</h3>
            <Stack gap="md" mt="md">
                <div>
                    <Text fw={500} mb="xs">
                        Pick suppliers to fill {line.totalQuantity} units
                    </Text>
                    <Text size="xs" c="dimmed" mb="sm">
                        Backend allocates cheapest-first across the suppliers you pick.
                    </Text>
                    <Stack gap="xs">
                        {availableResponses.map((r) => (
                            <Checkbox
                                key={r.id}
                                checked={picked.includes(r.supplierId)}
                                onChange={() => toggle(r.supplierId)}
                                label={
                                    <Group gap="xs">
                                        <Text size="sm" fw={500}>
                                            {r.supplier.businessName ?? '—'}
                                        </Text>
                                        <Text size="sm" c="dimmed">
                                            — {formatCurrency(r.unitPrice ?? '0')}/unit
                                            {r.leadTimeDays != null
                                                ? `, ${r.leadTimeDays}d lead`
                                                : ''}
                                        </Text>
                                    </Group>
                                }
                            />
                        ))}
                    </Stack>
                </div>

                {/* Allocation preview */}
                {previewing && (
                    <Text size="sm" c="dimmed">
                        Calculating allocation…
                    </Text>
                )}

                {preview && !previewing && (
                    <Alert
                        color={preview.hasShortfall ? 'orange' : 'blue'}
                        variant="light"
                    >
                        <Stack gap={4}>
                            <Text size="sm" fw={600}>
                                Effective price:{' '}
                                {formatCurrency(preview.effectivePrice)}/unit
                                {'  ·  '}
                                Lead time: {preview.leadTimeDays} days
                            </Text>
                            <div>
                                {preview.awards.map((a) => (
                                    <Text size="xs" c="dimmed" key={a.responseId}>
                                        {a.allocatedQty} × {a.supplierName ?? 'Supplier'} @{' '}
                                        {formatCurrency(a.unitPrice)}
                                    </Text>
                                ))}
                            </div>
                            {preview.hasShortfall && (
                                <Text size="sm" fw={600} c="orange">
                                    Covers {preview.allocatedQty} of {preview.requestedQty}{' '}
                                    units — {preview.shortfallQty} unavailable. Customers
                                    will be informed of the shortfall.
                                </Text>
                            )}
                        </Stack>
                    </Alert>
                )}

                <div>
                    <NumberInput
                        label="Final price per unit (charged to all customers)"
                        description={`Applied to all ${line.totalQuantity} units across ${line.allocations.length} customer${line.allocations.length === 1 ? '' : 's'}. Pre-filled with the computed effective price — adjust as needed.`}
                        value={finalPrice}
                        onChange={(v) => setFinalPrice(v)}
                        leftSection={<MdAttachMoney />}
                        decimalScale={2}
                        min={0}
                        placeholder="0.00"
                        style={{ maxWidth: 320 }}
                    />
                </div>

                <Textarea
                    label="Admin notes (optional, included in customer email)"
                    placeholder="E.g. Final pricing reflects bulk discount."
                    value={adminNotes}
                    onChange={(e) => setAdminNotes(e.currentTarget.value)}
                    rows={2}
                    autosize
                    minRows={2}
                    maxRows={4}
                />

                <Group justify="flex-end">
                    <Button
                        leftSection={<MdCheckCircle size={18} />}
                        color="green"
                        onClick={handleSubmit}
                        loading={finalizing}
                        disabled={picked.length === 0 || !finalPrice}
                    >
                        Finalize &amp; Deliver
                    </Button>
                </Group>
            </Stack>
        </Card>
    );
}

// ── Final Pricing summary (FINALIZED / DELIVERED) ───────────────────────────
function FinalPricingCard({
    product,
    rfq,
}: {
    product: UnifiedProductView;
    rfq: AggregatedRfqDetail;
}) {
    const line = rfq.lineItems[0];
    if (!line || !line.adminFinalPrice) return null;

    const winner = line.responses.find(
        (r) => r.supplierId === line.selectedSupplierId,
    );

    const finalPriceNum = parseFloat(line.adminFinalPrice);

    return (
        <Card className={styles.section}>
            <h3>Final Pricing</h3>
            <div className={styles.infoGrid}>
                <div className={styles.infoItem}>
                    <span className={styles.label}>Selected Supplier:</span>
                    <span className={styles.value}>
                        {winner?.supplier.businessName ?? '—'}
                    </span>
                </div>
                <div className={styles.infoItem}>
                    <span className={styles.label}>Final Price per Unit:</span>
                    <span className={styles.value}>{formatCurrency(finalPriceNum)}</span>
                </div>
                <div className={styles.infoItem}>
                    <span className={styles.label}>Total Quantity:</span>
                    <span className={styles.value}>{product.totalQuantity} units</span>
                </div>
                <div className={styles.infoItem}>
                    <span className={styles.label}>Total Value:</span>
                    <span className={styles.value}>
                        {formatCurrency(finalPriceNum * product.totalQuantity)}
                    </span>
                </div>
            </div>

            <Group justify="space-between" mt="md" mb="xs">
                <Text fw={600}>Per-customer breakdown</Text>
            </Group>
            <Table className={styles.table}>
                <Table.Thead>
                    <Table.Tr>
                        <Table.Th>Customer</Table.Th>
                        <Table.Th>Quote Number</Table.Th>
                        <Table.Th>Quantity</Table.Th>
                        <Table.Th>Subtotal</Table.Th>
                    </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                    {product.contributors.map((c) => (
                        <Table.Tr key={c.quoteLineItemId}>
                            <Table.Td>
                                <Text fw={500}>{c.customerName ?? '—'}</Text>
                                <Text size="xs" c="dimmed">
                                    {c.customerEmail}
                                </Text>
                            </Table.Td>
                            <Table.Td>
                                <span className={styles.partNumber}>{c.quoteNumber}</span>
                            </Table.Td>
                            <Table.Td>
                                <Badge variant="outline">{c.quantity} units</Badge>
                            </Table.Td>
                            <Table.Td>
                                {formatCurrency(finalPriceNum * c.quantity)}
                            </Table.Td>
                        </Table.Tr>
                    ))}
                </Table.Tbody>
            </Table>
        </Card>
    );
}
