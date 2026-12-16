/**
 * RFQ Distribution Modal Component
 * 
 * Modal for distributing RFQ to selected suppliers.
 * Shows out-of-stock items and allows supplier selection.
 */

'use client';

import { useEffect, useState } from 'react';
import { Modal, Button, Checkbox, Textarea, Group, Alert, Stack, Text, Badge } from '@mantine/core';
import { MdPeople, MdWarning } from 'react-icons/md';
import { validateRfqDistribution } from '../../helpers/quoteHelpers';
// import type { QuoteLineItem, RfqDistributionBody } from '../../types/admin.types';
import styles from './QuoteModals.module.scss';
import type { QuoteLineItem, CreateRfqBody, CreateRfqLineItem } from '../../types/admin.types';
interface RfqDistributionModalProps {
  opened: boolean;
  onClose: () => void;
  onDistribute: (data: CreateRfqBody) => Promise<void>;
  loading: boolean;
  outOfStockItems: QuoteLineItem[];
  availableSuppliers?: Array<{
    id: string;
    name: string;
    rating?: number;
    avgResponseTime?: string;
  }>;
}

export default function RfqDistributionModal({
  opened,
  onClose,
  onDistribute,
  loading,
  outOfStockItems,
  availableSuppliers = [],
}: RfqDistributionModalProps) {
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [selectedSuppliers, setSelectedSuppliers] = useState<string[]>([]);
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<string[]>([]);

  const handleItemToggle = (itemId: string) => {
    setSelectedItems(prev =>
      prev.includes(itemId) ? prev.filter(id => id !== itemId) : [...prev, itemId]
    );
  };

  const handleSupplierToggle = (supplierId: string) => {
    setSelectedSuppliers(prev =>
      prev.includes(supplierId) ? prev.filter(id => id !== supplierId) : [...prev, supplierId]
    );
  };

  const handleSelectAllItems = () => {
    if (selectedItems.length === outOfStockItems.length) {
      setSelectedItems([]);
    } else {
      setSelectedItems(outOfStockItems.map(item => item.id));
    }
  };

  const handleSelectAllSuppliers = () => {
    if (selectedSuppliers.length === availableSuppliers.length) {
      setSelectedSuppliers([]);
    } else {
      setSelectedSuppliers(availableSuppliers.map(s => s.id));
    }
  };

  const handleSubmit = async () => {
    // Validate selections before building payload
    const validationErrors: string[] = [];
    if (selectedItems.length === 0) {
      validationErrors.push('Select at least one out-of-stock item');
    }
    if (selectedSuppliers.length === 0) {
      validationErrors.push('Select at least one supplier');
    }
    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }

    // Build line items with explicit null fallbacks for the optional fields
    const lineItems: CreateRfqLineItem[] = outOfStockItems
      .filter(item => selectedItems.includes(item.id))
      .map(item => ({
        quoteId: item.quoteId,
        catalogItemId: item.catalogItemId ?? null,
        partNumber: item.partNumber || null,
        partName: item.partName ?? null,
        quantity: item.quantity,
        notes: null,
      }));

    const body: CreateRfqBody = {
      supplierIds: selectedSuppliers,
      lineItems,
      notes: message.trim() || undefined,
      // Default deadline: 14 days from now. Wire this to a date picker in the UI later if needed.
      deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
    };

    setErrors([]);
    await onDistribute(body);
    handleClose();
  };

  const handleClose = () => {
    setSelectedItems([]);
    setSelectedSuppliers([]);
    setMessage('');
    setErrors([]);
    onClose();
  };

  useEffect(() => {
    if (outOfStockItems.length === 1) {
      setSelectedItems([outOfStockItems[0].id]);
    }
  }, [outOfStockItems.length, outOfStockItems[0]?.id]);


  return (
    <Modal
      opened={opened}
      onClose={handleClose}
      title="Distribute RFQ to Suppliers"
      size="lg"
      centered
    >
      <div className={styles.modalContent}>
        <Alert icon={<MdWarning size={20} />} color="blue" variant="light" mb="md">
          Select items and suppliers to send RFQ. Only approved suppliers will receive the request.
        </Alert>

        {/* Out-of-Stock Items Selection */}
        <div className={styles.section}>
          <Group justify="space-between" mb="sm">
            <Text fw={600}>Out-of-Stock Items ({outOfStockItems.length})</Text>
            <Button size="xs" variant="subtle" onClick={handleSelectAllItems}>
              {selectedItems.length === outOfStockItems.length ? 'Deselect All' : 'Select All'}
            </Button>
          </Group>
          <Stack gap="xs" className={styles.itemList}>
            {outOfStockItems.map(item => (
              <Checkbox
                key={item.id}
                checked={selectedItems.includes(item.id)}
                onChange={() => handleItemToggle(item.id)}
                label={
                  <div className={styles.itemLabel}>
                    <Text size="sm" fw={500}>
                      {item.partNumber}
                    </Text>
                    <Text size="xs" c="dimmed">
                      {item.partName || 'N/A'} • Qty: {item.quantity}
                    </Text>
                  </div>
                }
              />
            ))}
          </Stack>
        </div>

        {/* Supplier Selection */}
        <div className={styles.section}>
          <Group justify="space-between" mb="sm">
            <Text fw={600}>Available Suppliers ({availableSuppliers.length})</Text>
            {availableSuppliers.length > 0 && (
              <Button size="xs" variant="subtle" onClick={handleSelectAllSuppliers}>
                {selectedSuppliers.length === availableSuppliers.length
                  ? 'Deselect All'
                  : 'Select All'}
              </Button>
            )}
          </Group>
          {availableSuppliers.length > 0 ? (
            <Stack gap="xs" className={styles.supplierList}>
              {availableSuppliers.map(supplier => (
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
                        {supplier.rating && (
                          <Badge size="sm" variant="light" color="yellow">
                            ⭐ Rating: {supplier.rating != null ? Number(supplier.rating).toFixed(1) : 'N/A'}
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
              No approved suppliers available. Please ensure suppliers have completed KYC.
            </Alert>
          )}
        </div>

        {/* Optional Message */}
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
          <Button variant="subtle" onClick={handleClose} disabled={loading}>
            Cancel
          </Button>
          <Button
            leftSection={<MdPeople size={18} />}
            color="blue"
            onClick={handleSubmit}
            loading={loading}
          >
            Distribute RFQ
          </Button>
        </Group>
      </div>
    </Modal>
  );
}
