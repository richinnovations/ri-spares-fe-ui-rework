/**
 * Catalog Table Component
 * 
 * Displays paginated catalog items with search, filter, and actions.
 */

'use client';

import { useState } from 'react';
import {
  Table,
  TextInput,
  Button,
  Badge,
  ActionIcon,
  Pagination,
  Tabs,
  Skeleton,
  Text,
  Group,
  Stack,
} from '@mantine/core';
import { MdSearch, MdEdit, MdDelete, MdAdd, MdRefresh, MdUpload } from 'react-icons/md';
import { useCatalogQueue } from '../../hooks/useCatalogQueue';
import { formatPrice, formatCatalogDate, getCatalogStatusColor } from '../../helpers/catalogHelpers';
import type { CatalogItem } from '../../types/admin.types';
import styles from './CatalogTable.module.scss';

interface CatalogTableProps {
  onEdit: (item: CatalogItem) => void;
  onDelete: (item: CatalogItem) => void;
  onAdd: () => void;
  onBulkUpload: () => void;
}

export default function CatalogTable({ onEdit, onDelete, onAdd, onBulkUpload }: CatalogTableProps) {
  const {
    items,
    pagination,
    loading,
    error,
    search,
    isActive,
    page,
    handleSearchChange,
    handleActiveFilterChange,
    handlePageChange,
    refetch,
    clearFilters,
  } = useCatalogQueue();

  // Loading skeleton
  if (loading && !items.length) {
    return (
      <Stack gap="md">
        <Skeleton height={50} />
        <Skeleton height={400} />
      </Stack>
    );
  }

  // Error state
  if (error && !items.length) {
    return (
      <div className={styles.errorState}>
        <Text c="red" size="lg" fw={600}>
          Failed to load catalog
        </Text>
        <Text c="dimmed" size="sm" mt="xs">
          {error}
        </Text>
        <Button onClick={refetch} leftSection={<MdRefresh />} mt="md">
          Retry
        </Button>
      </div>
    );
  }

  // Empty state
  if (!loading && items.length === 0 && !search && isActive === null) {
    return (
      <div className={styles.emptyState}>
        <Text size="lg" fw={600} c="dimmed">
          No catalog items yet
        </Text>
        <Text size="sm" c="dimmed" mt="xs">
          Add your first catalog item to get started
        </Text>
        <Button onClick={onAdd} leftSection={<MdAdd />} mt="md">
          Add Catalog Item
        </Button>
      </div>
    );
  }

  // No results after filtering
  if (!loading && items.length === 0) {
    return (
      <div className={styles.noResults}>
        <Text size="lg" fw={600} c="dimmed">
          No items found
        </Text>
        <Text size="sm" c="dimmed" mt="xs">
          Try adjusting your search or filters
        </Text>
        <Button onClick={clearFilters} variant="light" mt="md">
          Clear Filters
        </Button>
      </div>
    );
  }

  return (
    <div className={styles.catalogTable}>
      {/* Header */}
      <div className={styles.header}>
        <Group justify="space-between" mb="md">
          <Text size="xl" fw={700}>
            Catalog Management
          </Text>
          <Group>
            <Button onClick={refetch} variant="light" leftSection={<MdRefresh />}>
              Refresh
            </Button>
            <Button onClick={onBulkUpload} variant="light" leftSection={<MdUpload />}>
              Bulk Upload
            </Button>
            <Button onClick={onAdd} leftSection={<MdAdd />}>
              Add Item
            </Button>
          </Group>
        </Group>

        {/* Search and Filters */}
        <Group mb="md">
          <TextInput
            placeholder="Search by part number, name, or SKU..."
            value={search}
            onChange={(e) => handleSearchChange(e.currentTarget.value)}
            leftSection={<MdSearch />}
            style={{ flex: 1 }}
          />
        </Group>

        {/* Status Tabs */}
        <Tabs
          value={isActive === null ? 'all' : isActive ? 'active' : 'inactive'}
          onChange={(value) => {
            if (value === 'all') handleActiveFilterChange(null);
            else if (value === 'active') handleActiveFilterChange(true);
            else if (value === 'inactive') handleActiveFilterChange(false);
          }}
        >
          <Tabs.List>
            <Tabs.Tab value="all">All</Tabs.Tab>
            <Tabs.Tab value="active">Active</Tabs.Tab>
            <Tabs.Tab value="inactive">Inactive</Tabs.Tab>
          </Tabs.List>
        </Tabs>
      </div>

      {/* Table */}
      <div className={styles.tableContainer}>
        <Table striped highlightOnHover>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Part Number</Table.Th>
              <Table.Th>Part Name</Table.Th>
              <Table.Th>Supplier SKU</Table.Th>
              <Table.Th>List Price</Table.Th>
              <Table.Th>Currency</Table.Th>
              <Table.Th>Status</Table.Th>
              <Table.Th>Created</Table.Th>
              <Table.Th>Actions</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {items.map((item) => (
              <Table.Tr key={item.id}>
                <Table.Td>
                  <Text fw={600}>{item.partNumber}</Text>
                </Table.Td>
                <Table.Td>
                  <Text>{item.partName || '-'}</Text>
                </Table.Td>
                <Table.Td>
                  <Text c="dimmed">{item.supplierSku || '-'}</Text>
                </Table.Td>
                <Table.Td>
                  <Text fw={500}>{formatPrice(item.listPrice, item.currency)}</Text>
                </Table.Td>
                <Table.Td>
                  <Text size="sm">{item.currency}</Text>
                </Table.Td>
                <Table.Td>
                  <Badge color={getCatalogStatusColor(item.isActive)}>
                    {item.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </Table.Td>
                <Table.Td>
                  <Text size="sm" c="dimmed">
                    {formatCatalogDate(item?.createdAt)}
                  </Text>
                </Table.Td>
                <Table.Td>
                  <Group gap="xs">
                    <ActionIcon
                      variant="light"
                      color="blue"
                      onClick={() => onEdit(item)}
                      title="Edit"
                    >
                      <MdEdit size={18} />
                    </ActionIcon>
                    <ActionIcon
                      variant="light"
                      color="red"
                      onClick={() => onDelete(item)}
                      title="Delete"
                    >
                      <MdDelete size={18} />
                    </ActionIcon>
                  </Group>
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </div>

      {/* Pagination */}
      {pagination && pagination.total_pages > 1 && (
        <div className={styles.pagination}>
          <Group justify="space-between" mt="md">
            <Text size="sm" c="dimmed">
              Showing {items.length} of {pagination.total} items
            </Text>
            <Pagination
              value={page}
              onChange={handlePageChange}
              total={pagination.total_pages}
            />
          </Group>
        </div>
      )}
    </div>
  );
}
