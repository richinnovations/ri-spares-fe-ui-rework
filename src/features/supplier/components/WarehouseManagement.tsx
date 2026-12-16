'use client';

// src/features/supplier/components/WarehouseManagement.tsx
//
// Warehouses are supplier addresses. Container owns fetching + mutations;
// the modal is purely presentational.
//
// Error policy: users see plain language and a retry. Payload details and
// stack traces go to the console, never the screen.

import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Badge,
  Box,
  Button,
  Group,
  Menu,
  Modal,
  Paper,
  SimpleGrid,
  Skeleton,
  Stack,
  Text,
  Title,
  ActionIcon,
} from '@mantine/core';
import {
  FaWarehouse,
  FaPlus,
  FaEllipsisV,
  FaStar,
  FaEdit,
  FaTrash,
  FaPhone,
  FaMapMarkerAlt,
  FaRedo,
} from 'react-icons/fa';
import { supplierWarehouseService } from '../services/supplierWarehouseService';
import type { Warehouse, WarehouseInput } from '../types/warehouse.types';
import { WarehouseFormModal } from './warehouse/WarehouseFormModal';

/**
 * Backend rejections (409 duplicate, "cannot delete primary…") carry a message
 * worth showing. Anything else is noise — show a generic line instead.
 */
function userFacingMessage(err: unknown, fallback: string): string {
  if (err instanceof Error && err.message) {
    const looksLikeJson = err.message.trim().startsWith('{') || err.message.includes('":');
    const tooLong = err.message.length > 160;
    if (!looksLikeJson && !tooLong) return err.message;
  }
  return fallback;
}

// ── Card ─────────────────────────────────────────────────────────────────────

function WarehouseCard({
  warehouse,
  onEdit,
  onDelete,
  onSetPrimary,
  busy,
}: {
  warehouse: Warehouse;
  onEdit: () => void;
  onDelete: () => void;
  onSetPrimary: () => void;
  busy: boolean;
}) {
  return (
    <Paper
      withBorder
      p="lg"
      radius="md"
      style={{
        backgroundColor: '#ffffff',
        borderLeft: warehouse.isPrimary ? '4px solid #0d9488' : '4px solid #e2e8f0',
        opacity: busy ? 0.6 : 1,
        transition: 'opacity 0.2s',
      }}
    >
      <Group justify="space-between" align="flex-start" mb="sm">
        <Group gap="sm">
          <Box
            style={{
              backgroundColor: warehouse.isPrimary ? '#ccfbf1' : '#f1f5f9',
              padding: '10px',
              borderRadius: '8px',
              display: 'flex',
            }}
          >
            <FaWarehouse size={18} color={warehouse.isPrimary ? '#0d9488' : '#64748b'} />
          </Box>
          <Stack gap={2}>
            <Text fw={700} style={{ color: '#1e293b' }}>
              {warehouse.warehouseName || 'Unnamed warehouse'}
            </Text>
            {warehouse.isPrimary && (
              <Badge size="xs" color="teal" variant="light" leftSection={<FaStar size={8} />}>
                Primary
              </Badge>
            )}
          </Stack>
        </Group>

        <Menu shadow="md" width={180} position="bottom-end">
          <Menu.Target>
            <ActionIcon variant="subtle" color="gray" disabled={busy}>
              <FaEllipsisV size={14} />
            </ActionIcon>
          </Menu.Target>
          <Menu.Dropdown>
            <Menu.Item leftSection={<FaEdit size={13} />} onClick={onEdit}>
              Edit
            </Menu.Item>
            {!warehouse.isPrimary && (
              <Menu.Item leftSection={<FaStar size={13} />} onClick={onSetPrimary}>
                Set as primary
              </Menu.Item>
            )}
            <Menu.Divider />
            <Menu.Item color="red" leftSection={<FaTrash size={13} />} onClick={onDelete}>
              Delete
            </Menu.Item>
          </Menu.Dropdown>
        </Menu>
      </Group>

      <Stack gap={6}>
        <Group gap={8} align="flex-start" wrap="nowrap">
          <Box pt={3}>
            <FaMapMarkerAlt size={12} color="#94a3b8" />
          </Box>
          <Text size="sm" c="dimmed">
            {warehouse.addressLine1}, {warehouse.city}, {warehouse.state} {warehouse.postalCode}
          </Text>
        </Group>
        {warehouse.phone && (
          <Group gap={8} wrap="nowrap">
            <FaPhone size={12} color="#94a3b8" />
            <Text size="sm" c="dimmed">
              {warehouse.phone}
            </Text>
          </Group>
        )}
      </Stack>
    </Paper>
  );
}

// ── Empty state ──────────────────────────────────────────────────────────────

function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <Paper withBorder p="xl" radius="md" style={{ backgroundColor: '#ffffff' }}>
      <Stack align="center" gap="sm" py="xl">
        <Box
          style={{
            backgroundColor: '#f1f5f9',
            borderRadius: '50%',
            width: 64,
            height: 64,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <FaWarehouse size={24} color="#94a3b8" />
        </Box>
        <Title order={4}>No warehouses yet</Title>
        <Text c="dimmed" ta="center" maw={400}>
          Add your first warehouse so buyers know where their parts ship from. You can add more
          later and choose which one is primary.
        </Text>
        <Button color="teal" mt="sm" leftSection={<FaPlus size={13} />} onClick={onAdd}>
          Add Warehouse
        </Button>
      </Stack>
    </Paper>
  );
}

// ── Container ────────────────────────────────────────────────────────────────

export default function WarehouseManagement() {
  const [warehouses, setWarehouses] = useState<Warehouse[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Warehouse | null>(null);
  const [deleting, setDeleting] = useState<Warehouse | null>(null);
  const [deletePending, setDeletePending] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoadError(null);
    try {
      const data = await supplierWarehouseService.list();
      setWarehouses(data);
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('[warehouse] failed to load', err);
      setWarehouses(null);
      setLoadError("We couldn't load your warehouses. Please try again.");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const handleSubmit = async (input: WarehouseInput) => {
    // Errors bubble to the modal, which renders them inline (e.g. 409 duplicate).
    if (editing) {
      await supplierWarehouseService.update(editing.id, input);
    } else {
      await supplierWarehouseService.create(input);
    }
    await load();
  };

  const handleSetPrimary = async (warehouse: Warehouse) => {
    setBusyId(warehouse.id);
    setActionError(null);
    try {
      await supplierWarehouseService.setPrimary(warehouse.id);
      await load();
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('[warehouse] set primary failed', err);
      setActionError(userFacingMessage(err, "We couldn't set that warehouse as primary."));
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setDeletePending(true);
    setActionError(null);
    try {
      await supplierWarehouseService.remove(deleting.id);
      setDeleting(null);
      await load();
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('[warehouse] delete failed', err);
      // e.g. "Cannot delete primary address while other addresses exist."
      setActionError(userFacingMessage(err, "We couldn't delete that warehouse."));
      setDeleting(null);
    } finally {
      setDeletePending(false);
    }
  };

  const loading = warehouses === null && !loadError;
  const isEmpty = warehouses !== null && warehouses.length === 0;

  return (
    <Stack gap="xl">
      <Group justify="space-between" align="center">
        <Stack gap={2}>
          <Title order={2} fw={800} style={{ fontSize: '28px', color: '#1e293b' }}>
            Warehouses
          </Title>
          <Text size="sm" c="dimmed">
            Manage the locations you ship parts from
          </Text>
        </Stack>
        <Button color="teal" leftSection={<FaPlus size={13} />} onClick={openCreate}>
          Add Warehouse
        </Button>
      </Group>

      {actionError && (
        <Alert color="red" variant="light" withCloseButton onClose={() => setActionError(null)}>
          {actionError}
        </Alert>
      )}

      {loadError ? (
        <Paper withBorder p="xl" radius="md" style={{ backgroundColor: '#ffffff' }}>
          <Stack align="center" gap="sm" py="xl">
            <Title order={4}>Something went wrong</Title>
            <Text c="dimmed" ta="center" maw={400}>
              {loadError}
            </Text>
            <Button
              variant="light"
              color="teal"
              mt="sm"
              leftSection={<FaRedo size={12} />}
              onClick={() => void load()}
            >
              Retry
            </Button>
          </Stack>
        </Paper>
      ) : loading ? (
        <SimpleGrid cols={{ base: 1, md: 2 }} spacing="lg">
          <Skeleton height={160} radius="md" />
          <Skeleton height={160} radius="md" />
        </SimpleGrid>
      ) : isEmpty ? (
        <EmptyState onAdd={openCreate} />
      ) : (
        <SimpleGrid cols={{ base: 1, md: 2 }} spacing="lg">
          {warehouses!.map((w) => (
            <WarehouseCard
              key={w.id}
              warehouse={w}
              busy={busyId === w.id}
              onEdit={() => {
                setEditing(w);
                setFormOpen(true);
              }}
              onDelete={() => setDeleting(w)}
              onSetPrimary={() => void handleSetPrimary(w)}
            />
          ))}
        </SimpleGrid>
      )}

      <WarehouseFormModal
        opened={formOpen}
        onClose={() => setFormOpen(false)}
        warehouse={editing}
        onSubmit={handleSubmit}
      />

      <Modal
        opened={deleting !== null}
        onClose={() => setDeleting(null)}
        title="Delete warehouse"
        centered
        size="sm"
      >
        <Stack gap="md">
          <Text size="sm">
            Delete <strong>{deleting?.warehouseName || 'this warehouse'}</strong>? This cannot be
            undone.
          </Text>
          {deleting?.isPrimary && (
            <Alert color="yellow" variant="light">
              This is your primary warehouse. If you have others, set a different one as primary
              first.
            </Alert>
          )}
          <Group justify="flex-end">
            <Button variant="default" onClick={() => setDeleting(null)} disabled={deletePending}>
              Cancel
            </Button>
            <Button color="red" onClick={handleDelete} loading={deletePending}>
              Delete
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Stack>
  );
}
