'use client';

// src/features/supplier/components/catalog/CatalogFormModal.tsx

import { useEffect, useState } from 'react';
import {
  Modal,
  TextInput,
  NumberInput,
  Switch,
  Button,
  Group,
  Stack,
  SimpleGrid,
  Alert,
} from '@mantine/core';
import type {
  CatalogItem,
  CreateCatalogInput,
  UpdateCatalogInput,
} from '../../types/catalog.types';

interface Props {
  opened: boolean;
  onClose: () => void;
  /** null = create; a record = edit */
  item: CatalogItem | null;
  onCreate: (input: CreateCatalogInput) => Promise<void>;
  onUpdate: (id: string, input: UpdateCatalogInput) => Promise<void>;
}

export function CatalogFormModal({ opened, onClose, item, onCreate, onUpdate }: Props) {
  const isEdit = item !== null;

  const [partNumber, setPartNumber] = useState('');
  const [partName, setPartName] = useState('');
  const [supplierSku, setSupplierSku] = useState('');
  const [listPrice, setListPrice] = useState<number | string>('');
  const [currency, setCurrency] = useState('USD');
  const [isActive, setIsActive] = useState(true);

  const [error, setError] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!opened) return;
    setError(null);
    setFieldError(null);
    if (item) {
      setPartNumber(item.partNumber ?? '');
      setPartName(item.partName ?? '');
      setSupplierSku(item.supplierSku ?? '');
      setListPrice(item.listPrice == null ? '' : Number(item.listPrice));
      setCurrency(item.currency ?? 'USD');
      setIsActive(item.isActive ?? true);
    } else {
      setPartNumber('');
      setPartName('');
      setSupplierSku('');
      setListPrice('');
      setCurrency('USD');
      setIsActive(true);
    }
  }, [opened, item]);

  const handleSubmit = async () => {
    setFieldError(null);
    setError(null);

    if (!partNumber.trim()) {
      setFieldError('Part number is required.');
      return;
    }
    const price = Number(listPrice);
    if (listPrice === '' || Number.isNaN(price) || price < 0) {
      setFieldError('List price must be a positive number.');
      return;
    }
    if (currency.trim().length !== 3) {
      setFieldError('Currency must be a 3-letter code (e.g. USD).');
      return;
    }

    setSubmitting(true);
    try {
      if (isEdit && item) {
        const payload: UpdateCatalogInput = {
          partNumber: partNumber.trim(),
          partName: partName.trim() || undefined,
          supplierSku: supplierSku.trim() || undefined,
          listPrice: price,
          currency: currency.trim().toUpperCase(),
          isActive,
        };
        await onUpdate(item.id, payload);
      } else {
        const payload: CreateCatalogInput = {
          partNumber: partNumber.trim(),
          partName: partName.trim() || undefined,
          supplierSku: supplierSku.trim() || undefined,
          listPrice: price,
          currency: currency.trim().toUpperCase(),
          isActive,
        };
        await onCreate(payload);
      }
      onClose();
    } catch (err) {
      // e.g. duplicate part number (409)
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={isEdit ? 'Edit Catalog Item' : 'Add Catalog Item'}
      size="lg"
      centered
    >
      <Stack gap="md">
        {error && (
          <Alert color="red" variant="light">
            {error}
          </Alert>
        )}
        {fieldError && (
          <Alert color="yellow" variant="light">
            {fieldError}
          </Alert>
        )}

        <TextInput
          label="Part Number"
          placeholder="LR011593"
          value={partNumber}
          onChange={(e) => setPartNumber(e.currentTarget.value)}
          withAsterisk
        />

        <TextInput
          label="Part Name"
          placeholder="Oil filter (optional)"
          value={partName}
          onChange={(e) => setPartName(e.currentTarget.value)}
        />

        <SimpleGrid cols={{ base: 1, sm: 2 }}>
          <TextInput
            label="Supplier SKU"
            placeholder="Optional"
            value={supplierSku}
            onChange={(e) => setSupplierSku(e.currentTarget.value)}
          />
          <TextInput
            label="Currency"
            placeholder="USD"
            maxLength={3}
            value={currency}
            onChange={(e) => setCurrency(e.currentTarget.value.toUpperCase())}
          />
        </SimpleGrid>

        <NumberInput
          label="List Price"
          min={0}
          decimalScale={2}
          prefix="$"
          value={listPrice}
          onChange={setListPrice}
          allowNegative={false}
          withAsterisk
        />

        <Switch
          label="Active"
          description="Inactive items are hidden from search and can't be ordered."
          checked={isActive}
          onChange={(e) => setIsActive(e.currentTarget.checked)}
        />

        <Group justify="flex-end" mt="sm">
          <Button variant="default" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button color="teal" onClick={handleSubmit} loading={submitting}>
            {isEdit ? 'Save Changes' : 'Add Catalog Item'}
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}
