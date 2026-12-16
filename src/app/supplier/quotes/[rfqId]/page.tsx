'use client';

import { use, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
    Title, Paper, Stack, Group, Text, Badge, Loader, Alert, Button, Grid,
    TextInput, Textarea, Switch, Divider,
} from '@mantine/core';
import { MdArrowBack, MdWarning, MdSend } from 'react-icons/md';
import { useSupplierRfqs } from '@/features/supplier/hooks/useSupplierRfqs';
import { useRfqResponse } from '@/features/supplier/hooks/useRfqDetail';
import type {
    RfqResponseBody, RfqResponseLine, RfqStatus,
} from '@/features/supplier/types/supplier.types';
import {
    validateRfqResponse,
    hasAtLeastOneAvailable,
    type LineErrors,
} from '@/features/supplier/validation/rfqResponse';

interface PageProps {
    params: Promise<{ rfqId: string }>;
}

const statusColors: Record<RfqStatus, string> = {
    PENDING: 'yellow',
    RESPONDED: 'green',
    EXPIRED: 'gray',
    CANCELLED: 'red',
};

// Replace with however your app stores the supplier's ID
function getCurrentSupplierId(): string {
    if (typeof window === 'undefined') return '';
    return localStorage.getItem('user_id') ?? localStorage.getItem('supplier_id') ?? '';
}

interface LineFormState {
    isAvailable: boolean;
    unitPrice: string;
    availableQuantity: string;
    leadTimeDays: string;
    notes: string;
}

export default function RfqDetailPage({ params }: PageProps) {
    const router = useRouter();
    const { rfqId } = use(params);

    const { rfqs, loading, error, findById, refetch } = useSupplierRfqs();
    const { submitting, submitResponse } = useRfqResponse();

    const rfq = findById(rfqId);

    const [lineState, setLineState] = useState<Record<string, LineFormState>>({});
    const [formError, setFormError] = useState<string | null>(null);
    const [lineErrors, setLineErrors] = useState<LineErrors>({});
    const [attempted, setAttempted] = useState(false);

    // Initialize form state when the RFQ becomes available
    useEffect(() => {
        if (!rfq) return;
        const initial: Record<string, LineFormState> = {};
        for (const li of rfq.lineItems) {
            initial[li.id] = {
                isAvailable: true,
                unitPrice: '',
                availableQuantity: String(li.quantity),
                leadTimeDays: '',
                notes: '',
            };
        }
        setLineState(initial);
    }, [rfq]);

    const updateLine = (lineId: string, patch: Partial<LineFormState>) => {
        setLineState(prev => {
            const next = {
                ...prev,
                [lineId]: { ...prev[lineId], ...patch },
            };
            // After the first submit attempt, re-check live so errors clear as fixed.
            if (attempted && rfq) {
                setLineErrors(validateRfqResponse(rfq.lineItems, next).errors);
            }
            return next;
        });
    };

    const handleSubmit = async () => {
        if (!rfq) return;
        setAttempted(true);

        // At least one line must be available — an all-"not available" response is empty.
        if (!hasAtLeastOneAvailable(lineState)) {
            setFormError('Mark at least one item as available before submitting.');
            return;
        }

        // Per-line validation: price/quantity/lead-time bounds.
        const { errors, valid } = validateRfqResponse(rfq.lineItems, lineState);
        if (!valid) {
            setLineErrors(errors);
            setFormError('Please fix the highlighted items before submitting.');
            return;
        }

        setLineErrors({});
        setFormError(null);

        const lines: RfqResponseLine[] = rfq.lineItems.map(li => {
            const state = lineState[li.id];
            return {
                rfqLineItemId: li.id,
                isAvailable: state.isAvailable,
                unitPrice: state.isAvailable && state.unitPrice
                    ? parseFloat(state.unitPrice).toFixed(2)
                    : null,
                availableQuantity: state.isAvailable && state.availableQuantity
                    ? parseInt(state.availableQuantity, 10)
                    : null,
                leadTimeDays: state.isAvailable && state.leadTimeDays
                    ? parseInt(state.leadTimeDays, 10)
                    : null,
                notes: state.notes.trim() || null,
            };
        });

        const body: RfqResponseBody = {
            rfqId: rfq.id,
            lines,
        };

        try {
            await submitResponse(body);
            await refetch();
            router.push('/supplier/quotes');
        } catch {
            // notification already shown
        }
    };

    if (loading) {
        return <Group justify="center" py="xl"><Loader /></Group>;
    }

    if (error || !rfq) {
        return (
            <Stack gap="md">
                <Alert icon={<MdWarning size={20} />} color="red" title="Error">
                    {error ?? 'RFQ not found'}
                </Alert>
                <Button
                    leftSection={<MdArrowBack size={18} />}
                    variant="light"
                    onClick={() => router.push('/supplier/quotes')}
                >
                    Back to Quotes
                </Button>
            </Stack>
        );
    }

    const readOnly = rfq.status === 'RESPONDED' || rfq.status === 'EXPIRED' || rfq.status === 'CANCELLED';

    return (
        <Stack gap="xl">
            <Group justify="space-between">
                <Group gap="md">
                    <Button
                        leftSection={<MdArrowBack size={18} />}
                        variant="subtle"
                        onClick={() => router.push('/supplier/quotes')}
                    >
                        Back
                    </Button>
                    <Title order={2} fw={800} style={{ fontSize: '28px', color: '#1e293b' }}>
                        {rfq.rfqNumber}
                    </Title>
                    <Badge color={statusColors[rfq.status]} variant="light" size="lg">
                        {rfq.status}
                    </Badge>
                </Group>
            </Group>

            {rfq.notes && (
                <Paper withBorder p="md" radius="md" style={{ backgroundColor: '#f8fafc' }}>
                    <Text size="sm" c="dimmed" mb={4}>Buyer's note</Text>
                    <Text>{rfq.notes}</Text>
                </Paper>
            )}

            {rfq.status === 'RESPONDED' && (
                <Alert color="green" variant="light">
                    You've already responded to this RFQ.
                </Alert>
            )}

            {(rfq.status === 'EXPIRED' || rfq.status === 'CANCELLED') && (
                <Alert color="gray" variant="light">
                    This RFQ is no longer accepting responses.
                </Alert>
            )}

            <Paper withBorder p="xl" radius="md" style={{ backgroundColor: '#ffffff' }}>
                <Stack gap="lg">
                    <Title order={4} fw={700}>Items ({rfq.lineItems.length})</Title>

                    {rfq.lineItems.map((li, idx) => {
                        const state = lineState[li.id];
                        if (!state) return null;

                        return (
                            <div key={li.id}>
                                {idx > 0 && <Divider my="md" />}
                                <Stack gap="md">
                                    <Group justify="space-between">
                                        <div>
                                            <Text fw={600}>{li.partNumber ?? '—'}</Text>
                                            <Text size="sm" c="dimmed">
                                                {li.partName ?? 'No description'} • Qty: {li.quantity}
                                            </Text>
                                            {li.notes && (
                                                <Text size="xs" c="dimmed" mt={4}>
                                                    Buyer note: {li.notes}
                                                </Text>
                                            )}
                                        </div>
                                        <Switch
                                            label={state.isAvailable ? 'Available' : 'Not available'}
                                            checked={state.isAvailable}
                                            onChange={(e) =>
                                                updateLine(li.id, { isAvailable: e.currentTarget.checked })
                                            }
                                            disabled={readOnly}
                                        />
                                    </Group>

                                    {state.isAvailable && (
                                       <Grid gutter="md">
                                            <Grid.Col span={{ base: 12, md: 4 }}>
                                                <TextInput
                                                    label="Unit Price"
                                                    placeholder="0.00"
                                                    value={state.unitPrice}
                                                    onChange={(e) => updateLine(li.id, { unitPrice: e.currentTarget.value })}
                                                    error={lineErrors[li.id]?.unitPrice}
                                                    disabled={readOnly}
                                                    type="number"
                                                    min={0}
                                                    step={0.01}
                                                />
                                            </Grid.Col>
                                            <Grid.Col span={{ base: 12, md: 4 }}>
                                                <TextInput
                                                    label="Available Qty"
                                                    description={`Requested: ${li.quantity}`}
                                                    placeholder={String(li.quantity)}
                                                    value={state.availableQuantity}
                                                    onChange={(e) => updateLine(li.id, { availableQuantity: e.currentTarget.value })}
                                                    error={lineErrors[li.id]?.availableQuantity}
                                                    disabled={readOnly}
                                                    type="number"
                                                    min={0}
                                                    max={li.quantity}
                                                />
                                            </Grid.Col>
                                            <Grid.Col span={{ base: 12, md: 4 }}>
                                                <TextInput
                                                    label="Lead Time (days)"
                                                    placeholder="e.g. 5"
                                                    value={state.leadTimeDays}
                                                    onChange={(e) => updateLine(li.id, { leadTimeDays: e.currentTarget.value })}
                                                    error={lineErrors[li.id]?.leadTimeDays}
                                                    disabled={readOnly}
                                                    type="number"
                                                    min={0}
                                                />
                                            </Grid.Col>
                                        </Grid>
                                    )}

                                    <Textarea
                                        label="Notes (optional)"
                                        placeholder={
                                            state.isAvailable
                                                ? 'e.g. In stock at Dubai warehouse'
                                                : 'e.g. Not available, can source in 2 weeks'
                                        }
                                        value={state.notes}
                                        onChange={(e) => updateLine(li.id, { notes: e.currentTarget.value })}
                                        disabled={readOnly}
                                        minRows={2}
                                    />
                                </Stack>
                            </div>
                        );
                    })}

                    {formError && <Alert color="red" variant="light">{formError}</Alert>}

                    {!readOnly && (
                        <Group justify="flex-end" mt="md">
                            <Button
                                leftSection={<MdSend size={18} />}
                                color="blue"
                                size="md"
                                onClick={handleSubmit}
                                loading={submitting}
                            >
                                Submit Response
                            </Button>
                        </Group>
                    )}
                </Stack>
            </Paper>
        </Stack>
    );
}