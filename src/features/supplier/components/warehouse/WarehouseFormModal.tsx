'use client';

// src/features/supplier/components/warehouse/WarehouseFormModal.tsx

import { useEffect, useState } from 'react';
import {
  Modal,
  TextInput,
  Switch,
  Button,
  Group,
  Stack,
  SimpleGrid,
  Alert,
} from '@mantine/core';
import { EMPTY_WAREHOUSE_INPUT, type Warehouse, type WarehouseInput } from '../../types/warehouse.types';

type Errors = Partial<Record<keyof WarehouseInput, string>>;

const REQUIRED_FIELDS: (keyof WarehouseInput)[] = [
  'warehouseName',
  'addressLine1',
  'city',
  'state',
  'postalCode',
  'phone',
];

function validate(values: WarehouseInput): Errors {
  const errors: Errors = {};
  for (const field of REQUIRED_FIELDS) {
    if (!String(values[field]).trim()) {
      errors[field] = 'Required';
    }
  }
  return errors;
}

/** Existing record → form values. */
function toInput(warehouse: Warehouse): WarehouseInput {
  return {
    warehouseName: warehouse.warehouseName ?? '',
    addressLine1: warehouse.addressLine1 ?? '',
    city: warehouse.city ?? '',
    state: warehouse.state ?? '',
    postalCode: warehouse.postalCode ?? '',
    phone: warehouse.phone ?? '',
    isPrimary: warehouse.isPrimary ?? false,
  };
}

interface Props {
  opened: boolean;
  onClose: () => void;
  /** null = create mode; a record = edit mode */
  warehouse: Warehouse | null;
  onSubmit: (input: WarehouseInput) => Promise<void>;
}

export function WarehouseFormModal({ opened, onClose, warehouse, onSubmit }: Props) {
  const isEdit = warehouse !== null;

  const [values, setValues] = useState<WarehouseInput>(EMPTY_WAREHOUSE_INPUT);
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  // Reset the form whenever the modal opens or the target record changes.
  useEffect(() => {
    if (!opened) return;
    setValues(warehouse ? toInput(warehouse) : EMPTY_WAREHOUSE_INPUT);
    setErrors({});
    setServerError(null);
  }, [opened, warehouse]);

  const setField = <K extends keyof WarehouseInput>(key: K, value: WarehouseInput[K]) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const handleSubmit = async () => {
    const nextErrors = validate(values);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    setServerError(null);
    try {
      await onSubmit(values);
      onClose();
    } catch (err) {
      // Surfaces backend messages like "Address already exists" (409).
      setServerError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={isEdit ? 'Edit Warehouse' : 'Add Warehouse'}
      size="lg"
      centered
    >
      <Stack gap="md">
        {serverError && (
          <Alert color="red" variant="light">
            {serverError}
          </Alert>
        )}

        <TextInput
          label="Warehouse Name"
          placeholder="Main Distribution Center"
          value={values.warehouseName}
          onChange={(e) => setField('warehouseName', e.currentTarget.value)}
          error={errors.warehouseName}
          withAsterisk
        />

        <TextInput
          label="Address"
          placeholder="12 Industrial Estate Road"
          value={values.addressLine1}
          onChange={(e) => setField('addressLine1', e.currentTarget.value)}
          error={errors.addressLine1}
          withAsterisk
        />

        <SimpleGrid cols={{ base: 1, sm: 2 }}>
          <TextInput
            label="City"
            value={values.city}
            onChange={(e) => setField('city', e.currentTarget.value)}
            error={errors.city}
            withAsterisk
          />
          <TextInput
            label="State"
            value={values.state}
            onChange={(e) => setField('state', e.currentTarget.value)}
            error={errors.state}
            withAsterisk
          />
        </SimpleGrid>

        <SimpleGrid cols={{ base: 1, sm: 2 }}>
          <TextInput
            label="Postal Code"
            value={values.postalCode}
            onChange={(e) => setField('postalCode', e.currentTarget.value)}
            error={errors.postalCode}
            withAsterisk
          />
          <TextInput
            label="Phone"
            placeholder="+91 98765 43210"
            value={values.phone}
            onChange={(e) => setField('phone', e.currentTarget.value)}
            error={errors.phone}
            withAsterisk
          />
        </SimpleGrid>

        <Switch
          label="Set as primary warehouse"
          description="Orders default to the primary warehouse. Only one can be primary."
          checked={values.isPrimary}
          onChange={(e) => setField('isPrimary', e.currentTarget.checked)}
        />

        <Group justify="flex-end" mt="sm">
          <Button variant="default" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button color="teal" onClick={handleSubmit} loading={submitting}>
            {isEdit ? 'Save Changes' : 'Add Warehouse'}
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}
