'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Modal, Stack, Group, Text, Alert, Loader, Button, Table, Select,
  TextInput, Badge, Textarea, Divider,
} from '@mantine/core';
import { MdInfo, MdCheck } from 'react-icons/md';
import { useRfqComparison } from '@/features/admin/hooks/useRfqComparison';
import type {
  FinalizePricingBody, FinalizeLineSelection, RfqLineForComparison,
} from '@/features/admin/types/admin.types';

interface Props {
  opened: boolean;
  onClose: () => void;
  onFinalize: (body: FinalizePricingBody) => Promise<void>;
  loading: boolean;
  quoteId: string;
  currency?: string;
}

interface LineState {
  selectedSupplierId: string | null;
  finalPrice: string;
}

export default function PriceFinalizationModal({
  opened, onClose, onFinalize, loading, quoteId, currency = 'USD',
}: Props) {
  const { comparison, loading: fetching, error } = useRfqComparison(quoteId, opened);

  const [lineState, setLineState] = useState<Record<string, LineState>>({});
  const [adminNotes, setAdminNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  // Pre-select cheapest supplier for each line when comparison loads
  useEffect(() => {
    if (!comparison) return;
    const initial: Record<string, LineState> = {};
    for (const line of comparison.lineItems) {
      const cheapest = pickCheapest(line);
      initial[line.rfqLineItemId] = {
        selectedSupplierId: cheapest?.supplierId ?? null,
        finalPrice: cheapest?.unitPrice ?? '',
      };
    }
    setLineState(initial);
  }, [comparison]);

  const updateLine = (lineId: string, patch: Partial<LineState>) => {
    setLineState(prev => ({ ...prev, [lineId]: { ...prev[lineId], ...patch } }));
  };

  const handleSupplierChange = (line: RfqLineForComparison, supplierId: string | null) => {
    const supplier = line.responses.find(r => r.supplierId === supplierId);
    updateLine(line.rfqLineItemId, {
      selectedSupplierId: supplierId,
      finalPrice: supplier?.unitPrice ?? '',
    });
  };

  const grandTotal = useMemo(() => {
    if (!comparison) return 0;
    return comparison.lineItems.reduce((sum, line) => {
      const state = lineState[line.rfqLineItemId];
      const price = state?.finalPrice ? parseFloat(state.finalPrice) : 0;
      return sum + (isNaN(price) ? 0 : price * line.quantity);
    }, 0);
  }, [comparison, lineState]);

  const handleSubmit = async () => {
    if (!comparison) return;

    const lines: FinalizeLineSelection[] = [];
    for (const line of comparison.lineItems) {
      const state = lineState[line.rfqLineItemId];
      if (!state?.selectedSupplierId) {
        setFormError(`Pick a supplier for ${line.partNumber ?? 'item'}`);
        return;
      }
      if (!state.finalPrice || parseFloat(state.finalPrice) <= 0) {
        setFormError(`Set a final price for ${line.partNumber ?? 'item'}`);
        return;
      }
      const supplier = line.responses.find(r => r.supplierId === state.selectedSupplierId);
      lines.push({
        rfqLineItemId: line.rfqLineItemId,
        selectedSupplierId: state.selectedSupplierId,
        selectedSupplierPrice: supplier?.unitPrice ?? '0',
        adminFinalPrice: parseFloat(state.finalPrice).toFixed(2),
      });
    }

    setFormError(null);

    try {
      await onFinalize({
        rfqId: comparison.rfqId,
        lines,
        adminNotes: adminNotes.trim() || undefined,
      });
      // Reset local state and close on success
      setLineState({});
      setAdminNotes('');
      onClose();
    } catch {
      // Error notification is already shown by the hook; keep modal open so admin can retry
    }
  };

  return (
    <Modal opened={opened} onClose={onClose} title="Finalize Pricing" size="xl" centered>
      <Stack gap="md">
        <Alert icon={<MdInfo size={20} />} color="blue" variant="light">
          Review supplier responses for each item. The cheapest available supplier is pre-selected — you can override the price before sending the final quote to the customer.
        </Alert>

        {fetching && <Group justify="center" py="lg"><Loader /></Group>}

        {error && (
          <Alert color="red" variant="light">{error}</Alert>
        )}

        {comparison && (
          <Stack gap="lg">
            {comparison.lineItems.map((line, idx) => {
              const state = lineState[line.rfqLineItemId];
              const hasResponses = line.responses.length > 0;

              return (
                <div key={line.rfqLineItemId}>
                  {idx > 0 && <Divider />}
                  <Stack gap="sm" mt="md">
                    <Group justify="space-between">
                      <div>
                        <Text fw={600}>{line.partNumber ?? '—'}</Text>
                        <Text size="sm" c="dimmed">
                          {line.partName ?? 'No description'} • Qty: {line.quantity}
                        </Text>
                      </div>
                      <Badge variant="light">
                        {line.responses.length} supplier{line.responses.length !== 1 ? 's' : ''} responded
                      </Badge>
                    </Group>

                    {!hasResponses && (
                      <Alert color="gray" variant="light">
                        No supplier responses available yet for this item.
                      </Alert>
                    )}

                    {hasResponses && (
                      <>
                        <Table withTableBorder withColumnBorders verticalSpacing="xs">
                          <Table.Thead>
                            <Table.Tr>
                              <Table.Th>Pick</Table.Th>
                              <Table.Th>Supplier</Table.Th>
                              <Table.Th>Unit Price</Table.Th>
                              <Table.Th>Lead Time</Table.Th>
                              <Table.Th>Notes</Table.Th>
                            </Table.Tr>
                          </Table.Thead>
                          <Table.Tbody>
                            {line.responses.map(r => {
                              const isSelected = state?.selectedSupplierId === r.supplierId;
                              return (
                                <Table.Tr
                                  key={r.id}
                                  style={{ cursor: 'pointer', backgroundColor: isSelected ? '#eff6ff' : undefined }}
                                  onClick={() => handleSupplierChange(line, r.supplierId)}
                                >
                                  <Table.Td>{isSelected && <MdCheck size={18} color="#2563eb" />}</Table.Td>
                                  <Table.Td>
                                    <Text fw={500}>{r.supplierName ?? 'Unknown'}</Text>
                                    {r.supplierRating != null && (
                                      <Text size="xs" c="dimmed">⭐ {r.supplierRating.toFixed(1)}</Text>
                                    )}
                                  </Table.Td>
                                  <Table.Td>
                                    <Text fw={600}>{currency} {r.unitPrice ?? '—'}</Text>
                                  </Table.Td>
                                  <Table.Td>{r.leadTimeDays != null ? `${r.leadTimeDays} days` : '—'}</Table.Td>
                                  <Table.Td>
                                    <Text size="sm" c="dimmed">{r.notes ?? '—'}</Text>
                                  </Table.Td>
                                </Table.Tr>
                              );
                            })}
                          </Table.Tbody>
                        </Table>

                        <Group>
                          <TextInput
                            label="Final Price (admin)"
                            description="Override the supplier's price if needed"
                            value={state?.finalPrice ?? ''}
                            onChange={e => updateLine(line.rfqLineItemId, { finalPrice: e.currentTarget.value })}
                            type="number"
                            min={0}
                            step={0.01}
                            style={{ width: 200 }}
                          />
                          <Text size="sm" c="dimmed" mt="xl">
                            Subtotal: <strong>{currency} {((parseFloat(state?.finalPrice || '0') || 0) * line.quantity).toFixed(2)}</strong>
                          </Text>
                        </Group>
                      </>
                    )}
                  </Stack>
                </div>
              );
            })}

            <Divider />

            <Group justify="space-between" p="md" style={{ backgroundColor: '#f0f9ff', borderRadius: 8 }}>
              <Text fw={700} size="lg">Grand Total</Text>
              <Text fw={700} size="lg" c="blue">{currency} {grandTotal.toFixed(2)}</Text>
            </Group>

            <Textarea
              label="Admin Notes (optional)"
              placeholder="Internal notes about pricing decisions..."
              value={adminNotes}
              onChange={e => setAdminNotes(e.currentTarget.value)}
              maxLength={1000}
              description={`${adminNotes.length}/1000 characters`}
              minRows={2}
            />

            {formError && <Alert color="red" variant="light">{formError}</Alert>}

            <Group justify="flex-end">
              <Button variant="subtle" onClick={onClose} disabled={loading}>Cancel</Button>
              <Button color="green" onClick={handleSubmit} loading={loading}>
                Finalize Pricing
              </Button>
            </Group>
          </Stack>
        )}
      </Stack>
    </Modal>
  );
}

function pickCheapest(line: RfqLineForComparison) {
  const available = line.responses.filter(r => r.isAvailable && r.unitPrice != null);
  if (available.length === 0) return null;
  return available.reduce((best, current) => {
    const bestPrice = parseFloat(best.unitPrice ?? '0');
    const currentPrice = parseFloat(current.unitPrice ?? '0');
    return currentPrice < bestPrice ? current : best;
  });
}