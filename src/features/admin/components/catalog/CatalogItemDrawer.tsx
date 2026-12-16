/**
 * Catalog Item Drawer Component
 * 
 * Drawer for adding or editing catalog items with form validation.
 */

'use client';

import { useEffect } from 'react';
import {
  Drawer,
  TextInput,
  NumberInput,
  Select,
  Switch,
  Button,
  Stack,
  Group,
  Text,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { adminCatalogService } from '../../services/adminCatalogService';
import { validateCatalogItem } from '../../helpers/catalogHelpers';
import type { CatalogItem, CreateCatalogItemBody } from '../../types/admin.types';
import styles from './CatalogItemDrawer.module.scss';

interface CatalogItemDrawerProps {
  opened: boolean;
  onClose: () => void;
  mode: 'add' | 'edit';
  item?: CatalogItem | null;
  onSuccess: () => void;
}

export default function CatalogItemDrawer({
  opened,
  onClose,
  mode,
  item,
  onSuccess,
}: CatalogItemDrawerProps) {
  const form = useForm<CreateCatalogItemBody>({
    initialValues: {
      partNumber: '',
      partName: '',
      supplierSku: '',
      listPrice: 0,
      currency: 'USD',
      isActive: true,
    },
    validate: {
      partNumber: (value) => {
        if (!value || value.trim().length === 0) {
          return 'Part number is required';
        }
        if (value.length > 100) {
          return 'Part number must be 100 characters or less';
        }
        const validPattern = /^[a-zA-Z0-9\-_]+$/;
        if (!validPattern.test(value)) {
          return 'Part number can only contain letters, numbers, dashes, and underscores';
        }
        return null;
      },
      partName: (value) => {
        if (value && value.length > 255) {
          return 'Part name must be 255 characters or less';
        }
        return null;
      },
      supplierSku: (value) => {
        if (value && value.length > 100) {
          return 'Supplier SKU must be 100 characters or less';
        }
        return null;
      },
      listPrice: (value) => {
        if (value === undefined || value === null) {
          return 'Price is required';
        }
        if (value <= 0) {
          return 'Price must be greater than zero';
        }
        if (value > 1000000) {
          return 'Price seems unreasonably high';
        }
        return null;
      },
      currency: (value) => {
        if (value && !/^[A-Z]{3}$/.test(value)) {
          return 'Currency must be a 3-letter ISO code (e.g., USD, EUR)';
        }
        return null;
      },
    },
  });

  // Load item data when editing
  useEffect(() => {
    if (mode === 'edit' && item) {
      form.setValues({
        partNumber: item.partNumber || '',
        partName: item.partName || '',
        supplierSku: item.supplierSku || '',
        listPrice: parseFloat(item.listPrice),
        currency: item.currency,
        isActive: item.isActive,
      });
    } else if (mode === 'add') {
      form.reset();
    }
  }, [mode, item, opened]);

  const handleSubmit = async (values: CreateCatalogItemBody) => {
    try {
      // Additional validation
      const validation = validateCatalogItem(values);
      if (!validation.valid) {
        Object.entries(validation.errors).forEach(([field, error]) => {
          form.setFieldError(field, error);
        });
        return;
      }

      // if (mode === 'add') {
      //   await adminCatalogService.createCatalogItem(values);
      //   notifications.show({
      //     title: 'Success',
      //     message: 'Catalog item created successfully',
      //     color: 'green',
      //   });
      // } else if (mode === 'edit' && item) {
      //   await adminCatalogService.updateCatalogItem(item.id, values);
      //   notifications.show({
      //     title: 'Success',
      //     message: 'Catalog item updated successfully',
      //     color: 'green',
      //   });
      // }
      if (mode === 'add') {
        await adminCatalogService.create(values);
        notifications.show({
          title: 'Success',
          message: 'Catalog item created successfully',
          color: 'green',
        });
      } else if (mode === 'edit' && item) {
        await adminCatalogService.update(item.id, values);
        notifications.show({
          title: 'Success',
          message: 'Catalog item updated successfully',
          color: 'green',
        });
      }

      form.reset();
      onSuccess();
      onClose();
    } catch (error: unknown) {
      const errorMessage = (error as { response?: { data?: { message?: string } } }).response?.data?.message || 'Operation failed';

      // Handle duplicate part number error
      if ((error as { response?: { status?: number } }).response?.status === 409) {
        form.setFieldError('partNumber', 'This part number already exists');
      }
      
      notifications.show({
        title: 'Error',
        message: errorMessage,
        color: 'red',
      });
    }
  };

  const handleClose = () => {
    form.reset();
    onClose();
  };

  return (
    <Drawer
      opened={opened}
      onClose={handleClose}
      title={mode === 'add' ? 'Add Catalog Item' : 'Edit Catalog Item'}
      position="right"
      size="md"
      className={styles.drawer}
    >
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <Stack gap="md">
          <TextInput
            label="Part Number"
            placeholder="Enter part number"
            required
            {...form.getInputProps('partNumber')}
            disabled={mode === 'edit'} // Part number cannot be changed
          />

          <TextInput
            label="Part Name"
            placeholder="Enter part name (optional)"
            {...form.getInputProps('partName')}
          />

          <TextInput
            label="Supplier SKU"
            placeholder="Enter supplier SKU (optional)"
            {...form.getInputProps('supplierSku')}
          />

          <NumberInput
            label="List Price"
            placeholder="Enter list price"
            required
            min={0}
            max={1000000}
            decimalScale={2}
            fixedDecimalScale
            prefix="$"
            {...form.getInputProps('listPrice')}
          />

          <Select
            label="Currency"
            placeholder="Select currency"
            data={[
              { value: 'USD', label: 'USD - US Dollar' },
              { value: 'EUR', label: 'EUR - Euro' },
              { value: 'GBP', label: 'GBP - British Pound' },
              { value: 'CAD', label: 'CAD - Canadian Dollar' },
              { value: 'AUD', label: 'AUD - Australian Dollar' },
            ]}
            {...form.getInputProps('currency')}
          />

          <Switch
            label="Active"
            description="Inactive items are hidden from customers"
            {...form.getInputProps('isActive', { type: 'checkbox' })}
          />

          <Group justify="flex-end" mt="xl">
            <Button variant="light" onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit" loading={form.submitting}>
              {mode === 'add' ? 'Create' : 'Update'}
            </Button>
          </Group>
        </Stack>
      </form>
    </Drawer>
  );
}
