'use client';

// src/features/supplier/components/inventory/InventoryFormModal.tsx

import { useEffect, useState } from 'react';
import {
  Modal,
  Select,
  NumberInput,
  TextInput,
  Button,
  Group,
  Stack,
  Alert,
  Text,
  Loader,
  Center,
} from '@mantine/core';
import {
  CONDITIONS,
  type Condition,
  type InventoryItem,
  type CreateInventoryInput,
  type UpdateInventoryInput,
  type CatalogItemOption,
} from '../../types/inventory.types';

const conditionLabel = (c: string) =>
  c.charAt(0) + c.slice(1).toLowerCase();

const CONDITION_OPTIONS = CONDITIONS.map((c) => ({ value: c, label: conditionLabel(c) }));

interface Props {
  opened: boolean;
  onClose: () => void;
  /** null = create; a record = edit */
  item: InventoryItem | null;
  /** Catalog items with no inventory yet (create mode only). */
  catalogOptions: CatalogItemOption[];
  catalogLoading: boolean;
  onCreate: (input: CreateInventoryInput) => Promise<void>;
  onUpdate: (id: string, input: UpdateInventoryInput) => Promise<void>;
}

export function InventoryFormModal({
  opened,
  onClose,
  item,
  catalogOptions,
  catalogLoading,
  onCreate,
  onUpdate,
}: Props) {
  const isEdit = item !== null;

  const [catalogItemId, setCatalogItemId] = useState<string | null>(null);
  const [quantityOnHand, setQuantityOnHand] = useState<number | string>(0);
  const [quantityReserved, setQuantityReserved] = useState<number | string>(0);
  const [warehouseLocation, setWarehouseLocation] = useState('');
  const [condition, setCondition] = useState<Condition>('NEW');
  const [overridePrice, setOverridePrice] = useState<number | string>('');

  const [error, setError] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!opened) return;
    setError(null);
    setFieldError(null);
    if (item) {
      setCatalogItemId(item.catalogItem?.id ?? item.catalogItemId ?? null);
      setQuantityOnHand(item.quantityOnHand);
      setQuantityReserved(item.quantityReserved);
      setWarehouseLocation(item.warehouseLocation ?? '');
      setCondition((item.condition as Condition) ?? 'NEW');
      setOverridePrice(item.overridePrice == null ? '' : Number(item.overridePrice));
    } else {
      setCatalogItemId(null);
      setQuantityOnHand(0);
      setQuantityReserved(0);
      setWarehouseLocation('');
      setCondition('NEW');
      setOverridePrice('');
    }
  }, [opened, item]);

  const handleSubmit = async () => {
    setFieldError(null);
    setError(null);

    if (!isEdit && !catalogItemId) {
      setFieldError('Please select a catalog item.');
      return;
    }

    const onHand = Number(quantityOnHand) || 0;
    const reserved = Number(quantityReserved) || 0;
    if (onHand < 0 || reserved < 0) {
      setFieldError('Quantities cannot be negative.');
      return;
    }
    if (reserved > onHand) {
      setFieldError('Reserved quantity cannot exceed quantity on hand.');
      return;
    }

    const priceNum = overridePrice === '' ? undefined : Number(overridePrice);
    if (priceNum !== undefined && (Number.isNaN(priceNum) || priceNum < 0)) {
      setFieldError('Override price must be a positive number.');
      return;
    }

    setSubmitting(true);
    try {
      if (isEdit && item) {
        const payload: UpdateInventoryInput = {
          quantityOnHand: onHand,
          quantityReserved: reserved,
          warehouseLocation: warehouseLocation.trim() || undefined,
          condition,
          overridePrice: priceNum,
        };
        await onUpdate(item.id, payload);
      } else {
        const payload: CreateInventoryInput = {
          catalogItemId: catalogItemId!,
          quantityOnHand: onHand,
          quantityReserved: reserved,
          warehouseLocation: warehouseLocation.trim() || undefined,
          condition,
          overridePrice: priceNum,
        };
        await onCreate(payload);
      }
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const selectData = catalogOptions.map((c) => ({
    value: c.id,
    label: c.partName ? `${c.partNumber} — ${c.partName}` : c.partNumber,
  }));

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={isEdit ? 'Edit Inventory' : 'Add Inventory'}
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

        {isEdit ? (
          <TextInput
            label="Catalog Item"
            value={
              item?.catalogItem
                ? item.catalogItem.partName
                  ? `${item.catalogItem.partNumber} — ${item.catalogItem.partName}`
                  : item.catalogItem.partNumber
                : '—'
            }
            disabled
            description="The linked product can't be changed. Delete and re-add to move inventory."
          />
        ) : catalogLoading ? (
          <Center py="md">
            <Loader size="sm" />
          </Center>
        ) : selectData.length === 0 ? (
          <Alert color="blue" variant="light">
            Every catalog item already has inventory. Upload more catalog items first, or edit an
            existing inventory row.
          </Alert>
        ) : (
          <Select
            label="Catalog Item"
            placeholder="Select a product from your catalog"
            data={selectData}
            value={catalogItemId}
            onChange={setCatalogItemId}
            searchable
            withAsterisk
            nothingFoundMessage="No matching catalog item"
          />
        )}

        <Group grow>
          <NumberInput
            label="Quantity On Hand"
            min={0}
            value={quantityOnHand}
            onChange={setQuantityOnHand}
            allowNegative={false}
          />
          <NumberInput
            label="Quantity Reserved"
            min={0}
            value={quantityReserved}
            onChange={setQuantityReserved}
            allowNegative={false}
          />
        </Group>

        <Group grow>
          <Select
            label="Condition"
            data={CONDITION_OPTIONS}
            value={condition}
            onChange={(v) => setCondition((v as Condition) ?? 'NEW')}
          />
          <NumberInput
            label="Override Price"
            description="Optional — overrides the catalog list price"
            min={0}
            decimalScale={2}
            prefix="$"
            value={overridePrice}
            onChange={setOverridePrice}
            allowNegative={false}
          />
        </Group>

        <TextInput
          label="Warehouse Location"
          placeholder="Aisle 4, Rack B (optional)"
          value={warehouseLocation}
          onChange={(e) => setWarehouseLocation(e.currentTarget.value)}
        />

        <Group justify="flex-end" mt="sm">
          <Button variant="default" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button
            color="teal"
            onClick={handleSubmit}
            loading={submitting}
            disabled={!isEdit && selectData.length === 0 && !catalogLoading}
          >
            {isEdit ? 'Save Changes' : 'Add Inventory'}
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}
