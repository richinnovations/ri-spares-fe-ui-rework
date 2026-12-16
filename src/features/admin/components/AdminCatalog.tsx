'use client';

// src/features/admin/components/AdminCatalog.tsx
//
// Platform-internal catalog management for admins. Calls /admin/catalog* via
// adminCatalogService. Reuses the supplier CatalogFormModal.

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActionIcon,
  Badge,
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
import { adminCatalogService } from '../services/adminCatalogService';
import type {
  CatalogItem,
  CreateCatalogInput,
  UpdateCatalogInput,
} from '@/features/supplier/types/catalog.types';
import { CatalogFormModal } from '@/features/supplier/components/catalog/CatalogFormModal';

const PAGE_SIZE = 20;

const money = (v: string | number, currency: string | null) => {
  const n = Number(v);
  if (Number.isNaN(n)) return '—';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency || 'USD',
  }).format(n);
};

function userFacingMessage(err: unknown, fallback: string): string {
  if (err instanceof Error && err.message) {
    const jsonish = err.message.trim().startsWith('{') || err.message.includes('":');
    if (!jsonish && err.message.length <= 200) return err.message;
  }
  return fallback;
}

export default function AdminCatalog() {
  const [items, setItems] = useState<CatalogItem[] | null>(null);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<CatalogItem | null>(null);
  const [deleting, setDeleting] = useState<CatalogItem | null>(null);
  const [deletePending, setDeletePending] = useState(false);

  const loadList = useCallback(async (targetPage: number) => {
    setLoadError(null);
    setItems(null);
    try {
      const { items: rows, total: count } = await adminCatalogService.list(targetPage, PAGE_SIZE);
      setItems(rows);
      setTotal(count);
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('[admin-catalog] list failed', err);
      setItems(null);
      setLoadError(userFacingMessage(err, "We couldn't load the catalog. Please try again."));
    }
  }, []);

  useEffect(() => {
    void loadList(page);
  }, [page, loadList]);

  const handleCreate = async (input: CreateCatalogInput) => {
    await adminCatalogService.create(input);
    if (page !== 1) setPage(1);
    else await loadList(1);
  };

  const handleUpdate = async (id: string, input: UpdateCatalogInput) => {
    await adminCatalogService.update(id, input);
    await loadList(page);
  };

  const handleDelete = async (hard: boolean) => {
    if (!deleting) return;
    setDeletePending(true);
    setActionError(null);
    try {
      await adminCatalogService.remove(deleting.id, hard);
      setDeleting(null);
      const remaining = (items?.length ?? 1) - 1;
      if (hard && remaining === 0 && page > 1) setPage(page - 1);
      else await loadList(page);
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('[admin-catalog] delete failed', err);
      setActionError(userFacingMessage(err, "We couldn't delete that catalog item."));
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
      const haystack = [i.partNumber, i.partName ?? '', i.supplierSku ?? '']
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
            Platform Catalog
          </Title>
          <Text size="sm" c="dimmed">
            Internal product definitions held by the organization
          </Text>
        </Stack>
        <Button
          color="teal"
          leftSection={<FaPlus size={13} />}
          onClick={() => {
            setEditing(null);
            setFormOpen(true);
          }}
        >
          Add Catalog Item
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
          placeholder="Search part number, name, or SKU…"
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
            <Text c="dimmed" ta="center" maw={460}>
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
                <Table.Th>SKU</Table.Th>
                <Table.Th>List Price</Table.Th>
                <Table.Th>Status</Table.Th>
                <Table.Th style={{ borderRadius: '0 8px 8px 0' }}>Actions</Table.Th>
              </Table.Tr>
            </Table.Thead>

            <Table.Tbody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <Table.Tr key={i}>
                    <Table.Td colSpan={6} style={{ padding: '12px' }}>
                      <Skeleton height={18} radius="sm" />
                    </Table.Td>
                  </Table.Tr>
                ))
              ) : filtered.length === 0 ? (
                <Table.Tr>
                  <Table.Td
                    colSpan={6}
                    style={{ textAlign: 'center', padding: '60px', color: '#64748b' }}
                  >
                    <Stack align="center" gap="xs">
                      <FaBoxOpen size={22} color="#cbd5e1" />
                      <Text fw={600} style={{ color: '#475569' }}>
                        {hasSearch ? 'No matching catalog items' : 'No catalog items yet'}
                      </Text>
                      <Text size="sm" c="dimmed">
                        {hasSearch
                          ? 'Try a different search term.'
                          : 'Add a catalog item or bulk-upload to get started.'}
                      </Text>
                    </Stack>
                  </Table.Td>
                </Table.Tr>
              ) : (
                filtered.map((item) => (
                  <Table.Tr key={item.id}>
                    <Table.Td style={{ fontWeight: 600 }}>{item.partNumber}</Table.Td>
                    <Table.Td>
                      <Text size="sm" c="dimmed" lineClamp={1}>
                        {item.partName ?? '—'}
                      </Text>
                    </Table.Td>
                    <Table.Td>
                      <Text size="sm" c="dimmed">
                        {item.supplierSku ?? '—'}
                      </Text>
                    </Table.Td>
                    <Table.Td>{money(item.listPrice, item.currency)}</Table.Td>
                    <Table.Td>
                      <Badge variant="light" size="sm" color={item.isActive ? 'teal' : 'gray'}>
                        {item.isActive ? 'Active' : 'Inactive'}
                      </Badge>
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
                ))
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

      <CatalogFormModal
        opened={formOpen}
        onClose={() => setFormOpen(false)}
        item={editing}
        onCreate={handleCreate}
        onUpdate={handleUpdate}
      />

      <Modal
        opened={deleting !== null}
        onClose={() => setDeleting(null)}
        title="Delete catalog item"
        centered
        size="sm"
      >
        <Stack gap="md">
          <Text size="sm">
            Delete <strong>{deleting?.partNumber ?? 'this item'}</strong>?
          </Text>
          <Text size="xs" c="dimmed">
            &ldquo;Deactivate&rdquo; hides it but keeps history. &ldquo;Delete permanently&rdquo;
            removes it entirely and may fail if inventory or orders reference it.
          </Text>
          <Group justify="flex-end">
            <Button variant="default" onClick={() => setDeleting(null)} disabled={deletePending}>
              Cancel
            </Button>
            <Button
              variant="light"
              color="orange"
              onClick={() => void handleDelete(false)}
              loading={deletePending}
            >
              Deactivate
            </Button>
            <Button color="red" onClick={() => void handleDelete(true)} loading={deletePending}>
              Delete permanently
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Stack>
  );
}