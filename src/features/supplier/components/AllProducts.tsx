'use client';

// src/features/supplier/components/AllProducts.tsx
//
// Supplier inventory listing = "products". Paginated list + add / edit / delete.
// Container owns fetching and mutations; the modal is presentational.

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActionIcon,
  Badge,
  Box,
  Button,
  Group,
  Menu,
  Modal,
  Pagination,
  Paper,
  Skeleton,
  Stack,
  Table,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import {
  FaBoxOpen,
  FaEdit,
  FaEllipsisV,
  FaPlus,
  FaRedo,
  FaSearch,
  FaTrash,
} from 'react-icons/fa';
import { supplierInventoryService } from '../services/supplierInventoryService';
import type {
  InventoryItem,
  CatalogItemOption,
  CreateInventoryInput,
  UpdateInventoryInput,
} from '../types/inventory.types';
import { InventoryFormModal } from './inventory/InventoryFormModal';

const PAGE_SIZE = 20;

const currency = (v: string | number | null) => {
  if (v === null || v === '') return '—';
  const n = Number(v);
  return Number.isNaN(n)
    ? '—'
    : new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);
};

const humanize = (s: string) =>
  s
    .toLowerCase()
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

const conditionColor = (c: string) => {
  switch (c.toUpperCase()) {
    case 'NEW':
      return 'teal';
    case 'REFURBISHED':
      return 'blue';
    case 'USED':
      return 'orange';
    default:
      return 'gray';
  }
};

/** Show short backend messages; hide JSON-ish or overlong ones. */
function userFacingMessage(err: unknown, fallback: string): string {
  if (err instanceof Error && err.message) {
    const jsonish = err.message.trim().startsWith('{') || err.message.includes('":');
    if (!jsonish && err.message.length <= 160) return err.message;
  }
  return fallback;
}

export default function AllProducts() {
  const [items, setItems] = useState<InventoryItem[] | null>(null);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  // Catalog options for the add dropdown (items without inventory yet).
  const [catalogOptions, setCatalogOptions] = useState<CatalogItemOption[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(false);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<InventoryItem | null>(null);
  const [deleting, setDeleting] = useState<InventoryItem | null>(null);
  const [deletePending, setDeletePending] = useState(false);

  const loadList = useCallback(async (targetPage: number) => {
    setLoadError(null);
    setItems(null);
    try {
      const { items: rows, total: count } = await supplierInventoryService.list(
        targetPage,
        PAGE_SIZE,
      );
      setItems(rows);
      setTotal(count);
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('[inventory] list failed', err);
      setItems(null);
      setLoadError("We couldn't load your inventory. Please try again.");
    }
  }, []);

  useEffect(() => {
    void loadList(page);
  }, [page, loadList]);

  /**
   * Load catalog items that don't already have inventory. The backend enforces
   * one inventory row per catalog item, so offering taken ones would only 409.
   * We approximate "taken" from the current page plus a full inventory scan is
   * avoided — instead we filter against the ids we know about on this page.
   * For a precise exclusion, add a `?withoutInventory=true` flag server-side.
   */
  const openCreate = async () => {
    setEditing(null);
    setFormOpen(true);
    setCatalogLoading(true);
    try {
      const options = await supplierInventoryService.catalogItems();
      const takenIds = new Set((items ?? []).map((i) => i.catalogItem?.id ?? i.catalogItemId));
      setCatalogOptions(options.filter((o) => !takenIds.has(o.id)));
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('[inventory] catalog options failed', err);
      setCatalogOptions([]);
    } finally {
      setCatalogLoading(false);
    }
  };

  const handleCreate = async (input: CreateInventoryInput) => {
    await supplierInventoryService.create(input);
    // New row could land on any page; go to the first and refresh.
    if (page !== 1) setPage(1);
    else await loadList(1);
  };

  const handleUpdate = async (id: string, input: UpdateInventoryInput) => {
    await supplierInventoryService.update(id, input);
    await loadList(page);
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setDeletePending(true);
    setActionError(null);
    try {
      await supplierInventoryService.remove(deleting.id);
      setDeleting(null);
      // If we just removed the last row on a page, step back a page.
      const remaining = (items?.length ?? 1) - 1;
      if (remaining === 0 && page > 1) setPage(page - 1);
      else await loadList(page);
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('[inventory] delete failed', err);
      // Surfaces "Cannot delete inventory with active locks." etc.
      setActionError(userFacingMessage(err, "We couldn't delete that item."));
      setDeleting(null);
    } finally {
      setDeletePending(false);
    }
  };

  const filtered = useMemo(() => {
    if (!items) return [];
    const term = search.trim().toLowerCase();
    if (!term) return items;
    return items.filter((i) => {
      const haystack = [
        i.catalogItem?.partNumber ?? '',
        i.catalogItem?.partName ?? '',
        i.warehouseLocation ?? '',
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(term);
    });
  }, [items, search]);

  const loading = items === null && !loadError;
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const hasSearch = search.trim() !== '';

  return (
    <Stack gap="xl">
      <Group justify="space-between" align="center">
        <Stack gap={2}>
          <Title order={2} fw={800} style={{ fontSize: '28px', color: '#1e293b' }}>
            Products
          </Title>
          <Text size="sm" c="dimmed">
            Inventory you&apos;ve uploaded, with stock and pricing
          </Text>
        </Stack>
        <Button color="teal" leftSection={<FaPlus size={13} />} onClick={() => void openCreate()}>
          Add Inventory
        </Button>
      </Group>

      {actionError && (
        <Modal
          opened
          onClose={() => setActionError(null)}
          title="Couldn't complete that"
          centered
          size="sm"
        >
          <Stack gap="md">
            <Text size="sm">{actionError}</Text>
            <Group justify="flex-end">
              <Button onClick={() => setActionError(null)}>OK</Button>
            </Group>
          </Stack>
        </Modal>
      )}

      <Group>
        <TextInput
          placeholder="Search part number, name, or location…"
          size="md"
          style={{ width: '360px' }}
          value={search}
          onChange={(e) => setSearch(e.currentTarget.value)}
          rightSection={
            <ActionIcon color="blue" variant="filled">
              <FaSearch size={14} />
            </ActionIcon>
          }
        />
      </Group>

      {loadError ? (
        <Paper withBorder p="xl" radius="md" style={{ backgroundColor: '#ffffff' }}>
          <Stack align="center" gap="sm" py="xl">
            <Title order={4}>Something went wrong</Title>
            <Text c="dimmed" ta="center" maw={400}>
              {loadError}
            </Text>
            <Button
              variant="light"
              color="blue"
              mt="sm"
              leftSection={<FaRedo size={12} />}
              onClick={() => void loadList(page)}
            >
              Retry
            </Button>
          </Stack>
        </Paper>
      ) : (
        <Paper withBorder p="lg" radius="md" style={{ backgroundColor: '#ffffff' }}>
          <Table
            highlightOnHover
            withRowBorders={false}
            style={{ borderCollapse: 'separate', borderSpacing: '0 8px' }}
          >
            <Table.Thead style={{ backgroundColor: '#f8fafc' }}>
              <Table.Tr>
                <Table.Th style={{ borderRadius: '8px 0 0 8px', padding: '12px' }}>
                  Part No.
                </Table.Th>
                <Table.Th>Product Name</Table.Th>
                <Table.Th>Condition</Table.Th>
                <Table.Th>Price</Table.Th>
                <Table.Th>On Hand</Table.Th>
                <Table.Th>Reserved</Table.Th>
                <Table.Th>Available</Table.Th>
                <Table.Th>Location</Table.Th>
                <Table.Th style={{ borderRadius: '0 8px 8px 0' }}>Actions</Table.Th>
              </Table.Tr>
            </Table.Thead>

            <Table.Tbody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <Table.Tr key={i}>
                    <Table.Td colSpan={9} style={{ padding: '12px' }}>
                      <Skeleton height={18} radius="sm" />
                    </Table.Td>
                  </Table.Tr>
                ))
              ) : filtered.length === 0 ? (
                <Table.Tr>
                  <Table.Td
                    colSpan={9}
                    style={{ textAlign: 'center', padding: '60px', color: '#64748b' }}
                  >
                    <Stack align="center" gap="xs">
                      <FaBoxOpen size={22} color="#cbd5e1" />
                      <Text fw={600} style={{ color: '#475569' }}>
                        {hasSearch ? 'No matching products' : 'No inventory yet'}
                      </Text>
                      <Text size="sm" c="dimmed">
                        {hasSearch
                          ? 'Try a different search term.'
                          : 'Add inventory or upload a catalog to get started.'}
                      </Text>
                    </Stack>
                  </Table.Td>
                </Table.Tr>
              ) : (
                filtered.map((item) => {
                  const available = Math.max(item.quantityOnHand - item.quantityReserved, 0);
                  const isOut = item.quantityOnHand === 0;
                  const price =
                    item.overridePrice != null && item.overridePrice !== ''
                      ? item.overridePrice
                      : item.catalogItem?.listPrice ?? null;

                  return (
                    <Table.Tr key={item.id}>
                      <Table.Td style={{ fontWeight: 600 }}>
                        {item.catalogItem?.partNumber ?? '—'}
                      </Table.Td>
                      <Table.Td>
                        <Text size="sm" c="dimmed" lineClamp={1}>
                          {item.catalogItem?.partName ?? '—'}
                        </Text>
                      </Table.Td>
                      <Table.Td>
                        <Badge variant="light" size="sm" color={conditionColor(String(item.condition))}>
                          {humanize(String(item.condition))}
                        </Badge>
                      </Table.Td>
                      <Table.Td>
                        {currency(price)}
                        {item.overridePrice != null && item.overridePrice !== '' && (
                          <Text component="span" size="xs" c="dimmed">
                            {' '}
                            (override)
                          </Text>
                        )}
                      </Table.Td>
                      <Table.Td>
                        <Text size="sm" fw={700} c={isOut ? 'red' : undefined}>
                          {item.quantityOnHand}
                        </Text>
                      </Table.Td>
                      <Table.Td>
                        <Text size="sm" c="dimmed">
                          {item.quantityReserved}
                        </Text>
                      </Table.Td>
                      <Table.Td>
                        <Badge variant="light" size="sm" color={isOut ? 'red' : 'teal'}>
                          {available}
                        </Badge>
                      </Table.Td>
                      <Table.Td>
                        <Text size="sm" c="dimmed">
                          {item.warehouseLocation ?? '—'}
                        </Text>
                      </Table.Td>
                      <Table.Td>
                        <Menu shadow="md" width={160} position="bottom-end">
                          <Menu.Target>
                            <ActionIcon variant="subtle" color="gray">
                              <FaEllipsisV size={14} />
                            </ActionIcon>
                          </Menu.Target>
                          <Menu.Dropdown>
                            <Menu.Item
                              leftSection={<FaEdit size={13} />}
                              onClick={() => {
                                setEditing(item);
                                setFormOpen(true);
                              }}
                            >
                              Edit
                            </Menu.Item>
                            <Menu.Divider />
                            <Menu.Item
                              color="red"
                              leftSection={<FaTrash size={13} />}
                              onClick={() => setDeleting(item)}
                            >
                              Delete
                            </Menu.Item>
                          </Menu.Dropdown>
                        </Menu>
                      </Table.Td>
                    </Table.Tr>
                  );
                })
              )}
            </Table.Tbody>
          </Table>

          {!loading && pageCount > 1 && (
            <Group justify="space-between" mt="md">
              <Text size="sm" c="dimmed">
                {total} item{total === 1 ? '' : 's'} · page {page} of {pageCount}
              </Text>
              <Pagination value={page} onChange={setPage} total={pageCount} size="sm" />
            </Group>
          )}
        </Paper>
      )}

      <InventoryFormModal
        opened={formOpen}
        onClose={() => setFormOpen(false)}
        item={editing}
        catalogOptions={catalogOptions}
        catalogLoading={catalogLoading}
        onCreate={handleCreate}
        onUpdate={handleUpdate}
      />

      <Modal
        opened={deleting !== null}
        onClose={() => setDeleting(null)}
        title="Delete inventory"
        centered
        size="sm"
      >
        <Stack gap="md">
          <Text size="sm">
            Delete inventory for{' '}
            <strong>{deleting?.catalogItem?.partNumber ?? 'this item'}</strong>? This cannot be
            undone.
          </Text>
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
