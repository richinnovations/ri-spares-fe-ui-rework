/**
 * Product Queue Component
 *
 * Server-driven product table:
 *   - Pending products from /aggregated-rfq/aggregatable-lines
 *   - All in-flight + completed RFQs from /aggregated-rfq/all
 *
 * Mirrors `QuoteQueue`'s style: status tabs, search, date filter, pagination.
 *
 * NEW: select PENDING products straight from this list and distribute RFQs
 * without opening each product page. Reuses the existing
 * `AggregatedRfqDistributionModal` + `useActiveSuppliers`.
 *   - 1 product selected  -> single RFQ (same as the product detail page)
 *   - 2+ products selected -> ONE combined RFQ (multiple line items, one email)
 */

'use client';

import { useMemo, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
    Table,
    TextInput,
    Tabs,
    Badge,
    Button,
    Pagination,
    Skeleton,
    Alert,
    Checkbox,
    Group,
    Paper,
    Text,
} from '@mantine/core';
import { DatePickerInput } from '@mantine/dates';
import { notifications } from '@mantine/notifications';
import { MdSearch, MdRefresh, MdSend } from 'react-icons/md';

import { useProductQueue } from '../../hooks/useProductQueue';
import { useAllAggregatedRfqs } from '../../hooks/useAllAggregatedRfqs';
import { useActiveSuppliers } from '../../hooks/useActiveSuppliers';
import AggregatedRfqDistributionModal from './AggregatedRfqDistributionModal';
import {
    formatProductStatus,
    getProductStatusColor,
    formatQuoteDate,
    mergeProductRows,
    type ProductStatus,
} from '../../helpers/quoteHelpers';
import styles from './QuoteQueue.module.scss';
import { AggregatableGroup } from '../../types/admin.types';

const statusTabs: Array<{ value: ProductStatus | 'ALL'; label: string }> = [
    { value: 'ALL', label: 'All' },
    { value: 'PENDING', label: 'Pending' },
    { value: 'RFQ_SENT', label: 'RFQ Sent' },
    { value: 'RESPONDED', label: 'Responded' },
    { value: 'FINALIZED', label: 'Finalized' },
    { value: 'DELIVERED', label: 'Delivered' },
];

const PAGE_SIZE = 10;

// Inferred from the helpers / hooks so we don't redeclare shapes.
type ProductRow = ReturnType<typeof mergeProductRows>[number];
type ProductGroup = AggregatableGroup;

// Only PENDING products can be turned into a new RFQ from this list.
const isSelectable = (row: ProductRow) => row.status === 'PENDING';

// Pending rows link to /admin/quotes/products/<groupKey> — pull the key out
// so we can resolve the row back to its raw group for the modal.
const groupKeyFromHref = (href: string): string => {
    const last = href.split('/').filter(Boolean).pop() ?? '';
    try {
        return decodeURIComponent(last);
    } catch {
        return last;
    }
};

export default function ProductQueue() {
    const router = useRouter();

    const {
        data: pendingData,
        loading: pendingLoading,
        error: pendingError,
        actions: pendingActions,
    } = useProductQueue();
    const {
        data: allRfqs,
        loading: allRfqsLoading,
        error: allRfqsError,
        refetch: refetchAllRfqs,
    } = useAllAggregatedRfqs();
    const { suppliers, loading: suppliersLoading } = useActiveSuppliers(true);

    const [statusFilter, setStatusFilter] =
        useState<ProductStatus | undefined>(undefined);
    const [search, setSearch] = useState('');
    const [dateRange, setDateRange] = useState<[Date | null, Date | null]>([
        null,
        null,
    ]);
    const [page, setPage] = useState(1);

    // --- selection + distribution state --------------------------
    const [selectedKeys, setSelectedKeys] = useState<string[]>([]);
    // Groups currently being distributed (1 = single, >1 = combined RFQ).
    const [distGroups, setDistGroups] = useState<ProductGroup[] | null>(null);

    const loading = pendingLoading || allRfqsLoading;
    const error = pendingError || allRfqsError;

    // Same supplier mapping the product detail page uses.
    const supplierOptions = useMemo(
        () =>
            suppliers.map((s) => {
                const supplier = s as {
                    id: string;
                    businessName?: string | null;
                    business_name?: string | null;
                    name?: string | null;
                    companyName?: string | null;
                    rating?: number | string | null;
                };
                const displayName =
                    supplier.businessName ??
                    supplier.business_name ??
                    supplier.name ??
                    supplier.companyName ??
                    `Supplier ${supplier.id.slice(0, 8)}`;
                return {
                    id: supplier.id,
                    name: displayName,
                    rating: supplier.rating ?? null,
                };
            }),
        [suppliers],
    );

    const allRows = useMemo(() => {
        const rawGroups = pendingData?.items ?? [];
        return mergeProductRows(rawGroups, allRfqs);
    }, [pendingData, allRfqs]);

    const filteredRows = useMemo(() => {
        let rows = allRows;

        if (statusFilter) {
            rows = rows.filter((r) => r.status === statusFilter);
        }

        if (search.trim()) {
            const q = search.trim().toLowerCase();
            rows = rows.filter(
                (r) =>
                    (r.partNumber ?? '').toLowerCase().includes(q) ||
                    (r.partName ?? '').toLowerCase().includes(q) ||
                    (r.rfqNumber ?? '').toLowerCase().includes(q),
            );
        }

        if (dateRange[0] || dateRange[1]) {
            const [from, to] = dateRange;
            rows = rows.filter((r) => {
                const t = new Date(r.latestActivity).getTime();
                if (from && t < from.getTime()) return false;
                if (to && t > to.getTime() + 24 * 60 * 60 * 1000) return false;
                return true;
            });
        }

        return rows;
    }, [allRows, statusFilter, search, dateRange]);

    const paginated = useMemo(() => {
        const start = (page - 1) * PAGE_SIZE;
        return {
            items: filteredRows.slice(start, start + PAGE_SIZE),
            total: filteredRows.length,
        };
    }, [filteredRows, page]);

    // Reset page + clear selection whenever filters change.
    useEffect(() => {
        setPage(1);
        setSelectedKeys([]);
    }, [statusFilter, search, dateRange]);

    // --- selection helpers ---------------------------------------
    const selectableOnPage = useMemo(
        () => paginated.items.filter(isSelectable),
        [paginated.items],
    );
    const allPageSelected =
        selectableOnPage.length > 0 &&
        selectableOnPage.every((r) => selectedKeys.includes(r.rowKey));
    const somePageSelected =
        selectableOnPage.some((r) => selectedKeys.includes(r.rowKey)) &&
        !allPageSelected;

    const toggleAll = () => {
        if (allPageSelected) {
            setSelectedKeys((prev) =>
                prev.filter((k) => !selectableOnPage.some((r) => r.rowKey === k)),
            );
        } else {
            setSelectedKeys((prev) =>
                Array.from(
                    new Set([...prev, ...selectableOnPage.map((r) => r.rowKey)]),
                ),
            );
        }
    };

    const toggleRow = (key: string) =>
        setSelectedKeys((prev) =>
            prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
        );

    // Resolve a row -> its raw group (needed by the modal).
    const groupForRow = (row: ProductRow): ProductGroup | undefined => {
        const key = groupKeyFromHref(row.href);
        return pendingData?.items.find((g) => g.groupKey === key);
    };

    const selectedRows = useMemo(
        () => allRows.filter((r) => selectedKeys.includes(r.rowKey)),
        [allRows, selectedKeys],
    );

    // --- open the distribution flow ------------------------------
    const openMultiDistribute = () => {
        const groups = selectedRows
            .map(groupForRow)
            .filter((g): g is ProductGroup => Boolean(g));
        if (groups.length === 0) {
            notifications.show({
                title: 'Nothing to distribute',
                message: 'Selected products could not be resolved.',
                color: 'red',
            });
            return;
        }
        setDistGroups(groups);
    };

    const openSingleDistribute = (row: ProductRow) => {
        const group = groupForRow(row);
        if (group) setDistGroups([group]);
    };

    const closeDistribution = () => setDistGroups(null);

    // One combined RFQ (or one single RFQ) was created.
    const handleDistributed = (rfqId: string, rfqNumber: string) => {
        const count = distGroups?.length ?? 1;
        notifications.show({
            title: count > 1 ? 'Combined RFQ Distributed' : 'RFQ Distributed',
            message:
                count > 1
                    ? `RFQ ${rfqNumber} sent to suppliers for ${count} products`
                    : `Aggregated RFQ ${rfqNumber} sent to suppliers`,
            color: 'green',
        });
        setSelectedKeys([]);
        setDistGroups(null);
        router.push(`/admin/quotes/products/rfq/${rfqId}`);
    };

    const handleStatusChange = (value: string | null) => {
        setStatusFilter(
            value === 'ALL' || !value ? undefined : (value as ProductStatus),
        );
    };

    const handleRefresh = () => {
        pendingActions.refetch();
        refetchAllRfqs();
    };

    if (error) {
        return (
            <div className={styles.loadingState}>
                <Alert
                    color="red"
                    title="Error loading products"
                    className={styles.errorAlert}
                >
                    {error}
                    <Button
                        onClick={handleRefresh}
                        leftSection={<MdRefresh />}
                        variant="light"
                        color="red"
                        mt="md"
                    >
                        Retry
                    </Button>
                </Alert>
            </div>
        );
    }

    return (
        <>
            <div className={styles.filters}>
                <Tabs
                    value={statusFilter || 'ALL'}
                    onChange={handleStatusChange}
                    className={styles.statusTabs}
                >
                    <Tabs.List>
                        {statusTabs.map((tab) => (
                            <Tabs.Tab key={tab.value} value={tab.value}>
                                {tab.label}
                            </Tabs.Tab>
                        ))}
                    </Tabs.List>
                </Tabs>

                <div className={styles.searchRow}>
                    <TextInput
                        placeholder="Search by part number, part name, or RFQ number..."
                        value={search}
                        onChange={(e) => setSearch(e.currentTarget.value)}
                        leftSection={<MdSearch size={20} />}
                        className={styles.searchInput}
                    />

                    <DatePickerInput
                        type="range"
                        placeholder="Filter by date"
                        value={dateRange}
                        onChange={(value) =>
                            setDateRange(
                                value.map((v) => (v ? new Date(v) : null)) as [
                                    Date | null,
                                    Date | null,
                                ],
                            )
                        }
                        className={styles.datePicker}
                        clearable
                    />
                </div>
            </div>

            {/* Sticky bulk-action bar */}
            {selectedKeys.length > 0 && (
                <Paper
                    withBorder
                    radius="md"
                    p="sm"
                    mb="sm"
                    bg="indigo.0"
                    style={{ position: 'sticky', top: 8, zIndex: 5 }}
                >
                    <Group justify="space-between">
                        <Group gap="sm">
                            <Text fw={600} c="indigo.7" size="sm">
                                {selectedKeys.length} product
                                {selectedKeys.length === 1 ? '' : 's'} selected
                                {selectedKeys.length > 1 ? ' · one combined RFQ' : ''}
                            </Text>
                            <Button
                                variant="subtle"
                                size="xs"
                                onClick={() => setSelectedKeys([])}
                            >
                                Clear
                            </Button>
                        </Group>
                        <Button
                            leftSection={<MdSend size={16} />}
                            onClick={openMultiDistribute}
                            loading={suppliersLoading}
                        >
                            Distribute RFQ
                        </Button>
                    </Group>
                </Paper>
            )}

            {loading ? (
                <div className={styles.loadingState}>
                    {[...Array(5)].map((_, i) => (
                        <Skeleton key={i} height={60} mb={8} />
                    ))}
                </div>
            ) : paginated.items.length > 0 ? (
                <>
                    <div className={styles.tableContainer}>
                        <Table className={styles.table} highlightOnHover>
                            <Table.Thead>
                                <Table.Tr>
                                    <Table.Th style={{ width: 40 }}>
                                        <Checkbox
                                            aria-label="Select all products on this page"
                                            checked={allPageSelected}
                                            indeterminate={somePageSelected}
                                            onChange={toggleAll}
                                            disabled={selectableOnPage.length === 0}
                                        />
                                    </Table.Th>
                                    <Table.Th>Part Number</Table.Th>
                                    <Table.Th>Part Name</Table.Th>
                                    <Table.Th>Total Quantity</Table.Th>
                                    <Table.Th>Customers</Table.Th>
                                    <Table.Th>Status</Table.Th>
                                    <Table.Th>RFQ Number</Table.Th>
                                    <Table.Th>Last Activity</Table.Th>
                                    <Table.Th>Actions</Table.Th>
                                </Table.Tr>
                            </Table.Thead>
                            <Table.Tbody>
                                {paginated.items.map((row) => {
                                    const selectable = isSelectable(row);
                                    const isMulti = row.productCount > 1;
                                    return (
                                        <Table.Tr
                                            key={row.rowKey}
                                            bg={
                                                selectedKeys.includes(row.rowKey)
                                                    ? 'indigo.0'
                                                    : undefined
                                            }
                                        >
                                            <Table.Td>
                                                <Checkbox
                                                    aria-label={`Select ${row.partNumber ?? 'product'}`}
                                                    checked={selectedKeys.includes(row.rowKey)}
                                                    onChange={() => toggleRow(row.rowKey)}
                                                    disabled={!selectable}
                                                />
                                            </Table.Td>
                                            <Table.Td>
                                                <span className={styles.quoteNumber}>
                                                    {isMulti
                                                        ? 'Multiple parts'
                                                        : (row.partNumber ?? '-')}
                                                </span>
                                            </Table.Td>
                                            <Table.Td>
                                                <div className={styles.customerInfo}>
                                                    <div className={styles.customerName}>
                                                        {isMulti
                                                            ? `${row.productCount} products`
                                                            : (row.partName ?? '-')}
                                                    </div>
                                                    {!isMulti &&
                                                        !row.catalogItemId &&
                                                        row.status === 'PENDING' && (
                                                            <div className={styles.customerEmail}>
                                                                Off-catalog
                                                            </div>
                                                        )}
                                                </div>
                                            </Table.Td>
                                            <Table.Td>
                                                <span className={styles.amount}>
                                                    {row.totalQuantity} units
                                                </span>
                                            </Table.Td>
                                            <Table.Td>
                                                <Badge
                                                    color={row.customerCount > 1 ? 'grape' : 'gray'}
                                                    variant="light"
                                                >
                                                    {row.customerCount} customer
                                                    {row.customerCount === 1 ? '' : 's'}
                                                </Badge>
                                            </Table.Td>
                                            <Table.Td>
                                                <Badge
                                                    color={getProductStatusColor(row.status)}
                                                    variant="light"
                                                >
                                                    {formatProductStatus(row.status)}
                                                </Badge>
                                            </Table.Td>
                                            <Table.Td>
                                                <span className={styles.quoteNumber}>
                                                    {row.rfqNumber ?? '-'}
                                                </span>
                                            </Table.Td>
                                            <Table.Td>
                                                {formatQuoteDate(row.latestActivity)}
                                            </Table.Td>
                                            <Table.Td>
                                                <Group gap="xs" justify="flex-end" wrap="nowrap">
                                                    {selectable && (
                                                        <Button
                                                            size="xs"
                                                            variant="light"
                                                            color="teal"
                                                            leftSection={<MdSend size={14} />}
                                                            onClick={() => openSingleDistribute(row)}
                                                            loading={suppliersLoading}
                                                        >
                                                            Send RFQ
                                                        </Button>
                                                    )}
                                                    <Button
                                                        size="xs"
                                                        variant="light"
                                                        onClick={() => router.push(row.href)}
                                                    >
                                                        View
                                                    </Button>
                                                </Group>
                                            </Table.Td>
                                        </Table.Tr>
                                    );
                                })}
                            </Table.Tbody>
                        </Table>
                    </div>

                    <div className={styles.pagination}>
                        <Pagination
                            total={Math.ceil(paginated.total / PAGE_SIZE)}
                            value={page}
                            onChange={setPage}
                        />
                        <span className={styles.paginationInfo}>
                            Showing {(page - 1) * PAGE_SIZE + 1} to{' '}
                            {Math.min(page * PAGE_SIZE, paginated.total)} of{' '}
                            {paginated.total} products
                        </span>
                    </div>
                </>
            ) : (
                <div className={styles.emptyState}>
                    <p>
                        {statusFilter
                            ? `No products in "${formatProductStatus(statusFilter)}" status`
                            : 'No products found'}
                    </p>
                    {(statusFilter || search || dateRange[0] || dateRange[1]) && (
                        <Button
                            variant="subtle"
                            onClick={() => {
                                setStatusFilter(undefined);
                                setSearch('');
                                setDateRange([null, null]);
                            }}
                        >
                            Clear filters
                        </Button>
                    )}
                </div>
            )}

            {/*
              Same modal as the product detail page. Pass ALL selected groups
              at once -> the modal builds one RFQ with one line item per
              product (single product => single line item).
            */}
            {distGroups && distGroups.length > 0 && (
                <AggregatedRfqDistributionModal
                    opened
                    onClose={closeDistribution}
                    onDistributed={handleDistributed}
                    products={distGroups}
                    availableSuppliers={suppliersLoading ? [] : supplierOptions}
                />
            )}
        </>
    );
}