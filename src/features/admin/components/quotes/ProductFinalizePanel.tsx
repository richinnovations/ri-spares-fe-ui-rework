'use client';

import { useState } from 'react';
import {
    Card, Stack, Group, Text, Badge, Button, Alert, Collapse,
    Checkbox, NumberInput, Textarea, ActionIcon, Divider,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import {
    MdCheckCircle, MdExpandMore, MdExpandLess, MdAttachMoney, MdHistory,
} from 'react-icons/md';
import { aggregatedRfqApi } from '@/lib/api/aggregatedRfqApi';
import { useFinalizeAggregatedRfq } from '../../hooks/useFinalizeAggregatedRfq';
import {
    formatCurrency,
    canFinalizeProductPricing,
    type ProductStatus,
    type UnifiedProductLine,
} from '../../helpers/quoteHelpers';

import type {
    AllocationLineResult,
    FinalizeAggregatedRfqBody,
    FinalRfqHistoryAward,
} from '../../types/admin.types';

interface Props {
    rfqId: string;
    rfqNumber: string;
    products: UnifiedProductLine[];
    status: ProductStatus;
    onFinalized?: () => void;
}

// Per-product working state the panel collects before submitting.
interface RowState {
    picked: string[];
    preview: AllocationLineResult | null;
    previewing: boolean;
    finalPrice: string;
}

// Average of the unit prices for the currently-picked suppliers of a product.
function averageOfPicked(
    product: UnifiedProductLine,
    pickedIds: string[],
): number | null {
    const prices = product.responses
        .filter((r) => pickedIds.includes(r.supplierId) && r.unitPrice)
        .map((r) => parseFloat(r.unitPrice as unknown as string))
        .filter((n) => !Number.isNaN(n));
    if (prices.length === 0) return null;
    return prices.reduce((a, b) => a + b, 0) / prices.length;
}

export default function ProductFinalizePanel({
    rfqId,
    rfqNumber,
    products,
    status,
    onFinalized,
}: Props) {
    const { finalize, finalizing } = useFinalizeAggregatedRfq();
    const [expanded, setExpanded] = useState<string | null>(
        products[0]?.rfqLineItemId ?? null,
    );
    const [adminNotes, setAdminNotes] = useState('');
    const [rows, setRows] = useState<Record<string, RowState>>(() =>
        Object.fromEntries(
            products.map((p) => {
                // Seed from the most recent finalization if one exists, so an
                // already-finalized product shows its saved state on load.
                const latest = p.finalizations?.[0];
                return [
                    p.rfqLineItemId,
                    {
                        picked: latest ? latest.awards.map((a: FinalRfqHistoryAward) => a.supplierId) : [],
                        preview: null,
                        previewing: false,
                        finalPrice: latest?.adminFinalPrice ?? '',
                    },
                ];
            }),
        ),
    );
    const editable = canFinalizeProductPricing(status);

    const patchRow = (lineId: string, patch: Partial<RowState>) =>
        setRows((prev) => ({ ...prev, [lineId]: { ...prev[lineId], ...patch } }));

    // Toggle a supplier for a product and re-run that product's preview.
    const toggleSupplier = async (
        product: UnifiedProductLine,
        supplierId: string,
    ) => {
        const lineId = product.rfqLineItemId;
        const current = rows[lineId].picked;
        const picked = current.includes(supplierId)
            ? current.filter((id) => id !== supplierId)
            : [...current, supplierId];

        patchRow(lineId, { picked });

        if (picked.length === 0) {
            patchRow(lineId, { preview: null, finalPrice: '' });
            return;
        }

        patchRow(lineId, { previewing: true });
        try {
            const res = await aggregatedRfqApi.previewAllocation({
                aggregatedRfqId: rfqId,
                lines: [{ rfqLineItemId: lineId, supplierIds: picked }],
            });
            const result = res.lines[0] ?? null;
            patchRow(lineId, {
                preview: result,
                previewing: false,
                finalPrice: result ? result.effectivePrice.toFixed(2) : '',
            });
        } catch {
            patchRow(lineId, { preview: null, previewing: false });
        }
    };

    const handleFinalizeAll = async () => {
        // Only products that have at least one supplier picked + a price.
        const lines = products
            .map((p) => {
                const r = rows[p.rfqLineItemId];
                const priceNum = parseFloat(r.finalPrice);
                if (r.picked.length === 0 || Number.isNaN(priceNum) || priceNum <= 0) {
                    return null;
                }
                return {
                    rfqLineItemId: p.rfqLineItemId,
                    supplierIds: r.picked,
                    adminFinalPrice: priceNum.toFixed(2),
                };
            })
            .filter((l): l is NonNullable<typeof l> => l !== null);

        if (lines.length !== products.length) {
            notifications.show({
                title: 'Incomplete',
                message:
                    'Pick suppliers and set a final price for every product before finalizing.',
                color: 'red',
            });
            return;
        }

        const body: FinalizeAggregatedRfqBody = {
            aggregatedRfqId: rfqId,
            lines,
            adminNotes: adminNotes || undefined,
        };

        try {
            await finalize(body);
            notifications.show({
                title: 'RFQ Finalized',
                message: 'All products finalized. Customer quotes are being delivered.',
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


    return (
        <Card withBorder padding="lg">
            <Group justify="space-between" mb="md">
                <Text fw={700} size="lg">
                    Finalize Pricing — {rfqNumber}
                </Text>
                <Badge color="purple" variant="light">
                    {products.length} product{products.length === 1 ? '' : 's'}
                </Badge>
            </Group>

            {!editable && (
                <Alert color="cyan" variant="light" mb="md">
                    This RFQ is {status.toLowerCase()}. Finalize is available once
                    suppliers have responded and before delivery.
                </Alert>
            )}

            <Stack gap="sm">
                {products.map((product) => {
                    const r = rows[product.rfqLineItemId];
                    const isOpen = expanded === product.rfqLineItemId;
                    const availableResponses = product.responses.filter(
                        (resp) => resp.isAvailable && resp.unitPrice,
                    );
                    const ready =
                        r.picked.length > 0 &&
                        !Number.isNaN(parseFloat(r.finalPrice)) &&
                        parseFloat(r.finalPrice) > 0;
                    const sessionAvg = averageOfPicked(product, r.picked);
                    const pickedSuppliers = availableResponses.filter((resp) =>
                        r.picked.includes(resp.supplierId),
                    );
                    const history = product.finalizations ?? [];

                    return (
                        <Card key={product.rfqLineItemId} withBorder padding="sm">
                            {/* Compact row */}
                            <Group justify="space-between" wrap="nowrap">
                                <Group gap="sm" wrap="nowrap" style={{ minWidth: 0 }}>
                                    <ActionIcon
                                        variant="subtle"
                                        onClick={() =>
                                            setExpanded(isOpen ? null : product.rfqLineItemId)
                                        }
                                    >
                                        {isOpen ? <MdExpandLess /> : <MdExpandMore />}
                                    </ActionIcon>
                                    <div style={{ minWidth: 0 }}>
                                        <Text fw={600} truncate>
                                            {product.partNumber ?? '—'}
                                        </Text>
                                        <Text size="xs" c="dimmed" truncate>
                                            {product.partName ?? ''} · {product.totalQuantity} units ·{' '}
                                            {product.contributors.length} customer
                                            {product.contributors.length === 1 ? '' : 's'}
                                        </Text>
                                    </div>
                                </Group>
                                <Group gap="xs">
                                    {history.length > 0 && (
                                        <Badge color="teal" variant="outline">
                                            Last sent {formatCurrency(history[0].adminFinalPrice)}/unit
                                        </Badge>
                                    )}
                                    {ready ? (
                                        <Badge color="green" variant="light">
                                            {formatCurrency(r.finalPrice)}/unit
                                        </Badge>
                                    ) : (
                                        <Badge color="gray" variant="light">
                                            Not set
                                        </Badge>
                                    )}
                                </Group>
                            </Group>

                            {/* Expanded picker */}
                            <Collapse in={isOpen}>
                                <Stack gap="sm" mt="md">
                                    {availableResponses.length === 0 ? (
                                        <Alert color="yellow" variant="light">
                                            No available supplier responses for this product yet.
                                        </Alert>
                                    ) : (
                                        <>
                                            <Text size="sm" fw={500}>
                                                Pick suppliers to fill {product.totalQuantity} units
                                            </Text>
                                            <Stack gap="xs">
                                                {availableResponses.map((resp) => (
                                                    <Checkbox
                                                        key={resp.id}
                                                        disabled={!editable}
                                                        checked={r.picked.includes(resp.supplierId)}
                                                        onChange={() =>
                                                            toggleSupplier(product, resp.supplierId)
                                                        }
                                                        label={
                                                            <Group gap="xs">
                                                                <Text size="sm" fw={500}>
                                                                    {resp.supplier.businessName ?? '—'}
                                                                </Text>
                                                                <Text size="sm" c="dimmed">
                                                                    — {formatCurrency(resp.unitPrice ?? '0')}/unit
                                                                    {resp.leadTimeDays != null
                                                                        ? `, ${resp.leadTimeDays}d`
                                                                        : ''}
                                                                </Text>
                                                            </Group>
                                                        }
                                                    />
                                                ))}
                                            </Stack>

                                            {r.previewing && (
                                                <Text size="sm" c="dimmed">
                                                    Calculating allocation…
                                                </Text>
                                            )}

                                            {r.preview && !r.previewing && (
                                                <Alert
                                                    color={r.preview.hasShortfall ? 'orange' : 'blue'}
                                                    variant="light"
                                                >
                                                    <Stack gap={4}>
                                                        <Text size="sm" fw={600}>
                                                            Effective: {formatCurrency(r.preview.effectivePrice)}/unit
                                                            {'  ·  '}Lead: {r.preview.leadTimeDays}d
                                                        </Text>
                                                        {r.preview.awards.map((a) => (
                                                            <Text size="xs" c="dimmed" key={a.responseId}>
                                                                {a.allocatedQty} × {a.supplierName ?? 'Supplier'} @{' '}
                                                                {formatCurrency(a.unitPrice)}
                                                            </Text>
                                                        ))}
                                                        {r.preview.hasShortfall && (
                                                            <Text size="sm" fw={600} c="orange">
                                                                Covers {r.preview.allocatedQty} of{' '}
                                                                {r.preview.requestedQty} — {r.preview.shortfallQty}{' '}
                                                                unavailable. Customers will be informed.
                                                            </Text>
                                                        )}
                                                    </Stack>
                                                </Alert>
                                            )}

                                            <NumberInput
                                                label="Final price per unit"
                                                description="Pre-filled with effective price — adjust as needed."
                                                value={r.finalPrice}
                                                onChange={(v) =>
                                                    patchRow(product.rfqLineItemId, {
                                                        finalPrice: String(v),
                                                    })
                                                }
                                                leftSection={<MdAttachMoney />}
                                                decimalScale={2}
                                                min={0}
                                                disabled={!editable}
                                                style={{ maxWidth: 280 }}
                                            />

                                            {/* Selected suppliers / average price / admin final price */}
                                            {r.picked.length > 0 && (
                                                <Alert color="grape" variant="light">
                                                    <Stack gap={4}>
                                                        <Text size="sm" fw={600}>
                                                            Selection summary
                                                        </Text>
                                                        <Text size="xs" c="dimmed">
                                                            Selected suppliers:{' '}
                                                            {pickedSuppliers
                                                                .map((s) => s.supplier.businessName ?? '—')
                                                                .join(', ')}
                                                        </Text>
                                                        <Text size="xs" c="dimmed">
                                                            Average price:{' '}
                                                            {sessionAvg != null
                                                                ? formatCurrency(sessionAvg.toFixed(2))
                                                                : '—'}
                                                        </Text>
                                                        <Text size="xs" c="dimmed">
                                                            Admin finalized price:{' '}
                                                            {ready ? formatCurrency(r.finalPrice) : '—'}
                                                        </Text>
                                                    </Stack>
                                                </Alert>
                                            )}
                                        </>
                                    )}

                                    {/* Full finalization history — every supplier per round */}
                                    <Divider
                                        my={2}
                                        label={
                                            <Group gap={4}>
                                                <MdHistory size={14} />
                                                <Text size="xs" c="dimmed">
                                                    Finalization history
                                                </Text>
                                            </Group>
                                        }
                                        labelPosition="left"
                                    />
                                    {history.length === 0 && (
                                        <Text size="xs" c="dimmed">
                                            Not finalized yet.
                                        </Text>
                                    )}
                                    {history.map((entry) => (
                                        <Card key={entry.id} withBorder padding="xs" bg="gray.0">
                                            <Group justify="space-between" wrap="nowrap">
                                                <Text size="xs" c="dimmed">
                                                    {new Date(entry.finalizedAt).toLocaleString()}
                                                    {entry.finalizedByAdminName
                                                        ? ` · ${entry.finalizedByAdminName}`
                                                        : ''}
                                                </Text>
                                                <Badge size="sm" color="teal" variant="light">
                                                    Sent {formatCurrency(entry.adminFinalPrice)}/unit
                                                </Badge>
                                            </Group>
                                            <Text size="xs" c="dimmed" mt={2}>
                                                Suppliers:{' '}
                                                {entry.awards
                                                    .map(
                                                        (a) =>
                                                            `${a.supplierName} (${a.allocatedQty} × ${formatCurrency(
                                                                a.unitPrice,
                                                            )})`,
                                                    )
                                                    .join(', ')}
                                            </Text>
                                            {entry.averagePrice && (
                                                <Text size="xs" c="dimmed">
                                                    Average price: {formatCurrency(entry.averagePrice)}/unit
                                                </Text>
                                            )}
                                        </Card>
                                    ))}
                                </Stack>
                            </Collapse>
                        </Card>
                    );
                })}
            </Stack>


            {editable && (
                <>
                    <Textarea
                        label="Admin notes (optional, included in customer email)"
                        placeholder="E.g. Final pricing reflects bulk discount."
                        value={adminNotes}
                        onChange={(e) => setAdminNotes(e.currentTarget.value)}
                        autosize
                        minRows={2}
                        mt="md"
                    />
                    <Group justify="flex-end" mt="md">
                        <Button
                            leftSection={<MdCheckCircle size={18} />}
                            color="green"
                            onClick={handleFinalizeAll}
                            loading={finalizing}
                        >
                            Finalize &amp; Deliver All
                        </Button>
                    </Group>
                </>
            )}
        </Card>
    );
}
