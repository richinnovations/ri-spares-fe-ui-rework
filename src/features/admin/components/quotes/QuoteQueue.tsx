/**
 * Quote Queue Component
 *
 * Displays list of quotes with filtering, search, and pagination.
 * Includes a "By Quote" / "By Product" toggle at the top to switch
 * between the customer-quote view and the aggregated-product view.
 */

'use client';

import { useState } from 'react';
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
    Select,
    SegmentedControl,
} from '@mantine/core';
import { DatePickerInput } from '@mantine/dates';
import { MdSearch, MdRefresh } from 'react-icons/md';
import { useQuoteQueue } from '../../hooks/useQuoteQueue';
import {
    formatQuoteStatus,
    getQuoteStatusColor,
    formatQuoteScenario,
    getScenarioColor,
    formatCurrency,
    formatQuoteDate,
} from '../../helpers/quoteHelpers';
import type { QuoteStatus, QuoteScenario } from '../../types/admin.types';
import ProductQueue from './ProductQueue';
import styles from './QuoteQueue.module.scss';

const statusTabs: Array<{ value: QuoteStatus | 'ALL'; label: string }> = [
    { value: 'ALL', label: 'All' },
    { value: 'PENDING_RFQ', label: 'Pending RFQ' },
    { value: 'RFQ_SENT', label: 'RFQ Sent' },
    { value: 'SUPPLIER_RESPONDED', label: 'Responded' },
    { value: 'ADMIN_REVIEWING', label: 'Reviewing' },
    { value: 'FINALIZED', label: 'Finalized' },
    { value: 'AWAITING_CUSTOMER', label: 'Awaiting Customer' },
];

const scenarioOptions: Array<{ value: string; label: string }> = [
    { value: 'ALL', label: 'All Scenarios' },
    { value: 'IN_STOCK', label: 'In Stock' },
    { value: 'OUT_OF_STOCK', label: 'Out of Stock' },
    { value: 'PARTIAL', label: 'Partial' },
];

type ViewMode = 'quote' | 'product';

export default function QuoteQueue() {
    const router = useRouter();
    const { data, loading, error, filters, actions } = useQuoteQueue();
    const [viewMode, setViewMode] = useState<ViewMode>('quote');

    const handleStatusChange = (value: string | null) => {
        actions.setStatus(value === 'ALL' ? undefined : (value as QuoteStatus));
    };

    const handleScenarioChange = (value: string | null) => {
        actions.setScenario(
            value === 'ALL' ? undefined : (value as QuoteScenario),
        );
    };

    const handleViewQuote = (quoteId: string) => {
        router.push(`/admin/quotes/${quoteId}`);
    };

    if (error && viewMode === 'quote') {
        return (
            <div className={styles.quoteQueue}>
                <div className={styles.header}>
                    <h2>Quote Management</h2>
                </div>
                <Alert
                    color="red"
                    title="Error loading quotes"
                    className={styles.errorAlert}
                >
                    {error}
                    <Button
                        onClick={actions.refetch}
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
        <div className={styles.quoteQueue}>
            <div className={styles.header}>
                <h2>Quote Management</h2>
                <Button
                    onClick={actions.refetch}
                    leftSection={<MdRefresh />}
                    variant="subtle"
                    loading={loading}
                >
                    Refresh
                </Button>
            </div>

            {/* By Quote / By Product toggle */}
            <div className={styles.viewToggle}>
                <SegmentedControl
                    value={viewMode}
                    onChange={(v) => setViewMode(v as ViewMode)}
                    data={[
                        { label: 'By Quote', value: 'quote' },
                        { label: 'By Product', value: 'product' },
                    ]}
                />
            </div>

            {viewMode === 'product' ? (
                <ProductQueue />
            ) : (
                <>
                    <div className={styles.filters}>
                        <Tabs
                            value={filters.status || 'ALL'}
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
                                placeholder="Search by quote number, customer name, or email..."
                                value={filters.search}
                                onChange={(e) => actions.setSearch(e.currentTarget.value)}
                                leftSection={<MdSearch size={20} />}
                                className={styles.searchInput}
                            />

                            <Select
                                placeholder="Filter by scenario"
                                value={filters.scenario || 'ALL'}
                                onChange={handleScenarioChange}
                                data={scenarioOptions}
                                className={styles.scenarioSelect}
                                clearable={false}
                            />

                            <DatePickerInput
                                type="range"
                                placeholder="Filter by date"
                                value={filters.dateRange}
                                onChange={(value) =>
                                    actions.setDateRange(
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

                    {loading ? (
                        <div className={styles.loadingState}>
                            {[...Array(5)].map((_, i) => (
                                <Skeleton key={i} height={60} mb={8} />
                            ))}
                        </div>
                    ) : data && data.items && data.items.length > 0 ? (
                        <>
                            <div className={styles.tableContainer}>
                                <Table className={styles.table} highlightOnHover>
                                    <Table.Thead>
                                        <Table.Tr>
                                            <Table.Th>Quote Number</Table.Th>
                                            <Table.Th>Customer</Table.Th>
                                            <Table.Th>Status</Table.Th>
                                            <Table.Th>Scenario</Table.Th>
                                            <Table.Th>Items</Table.Th>
                                            <Table.Th>Total Amount</Table.Th>
                                            <Table.Th>Created</Table.Th>
                                            <Table.Th>Actions</Table.Th>
                                        </Table.Tr>
                                    </Table.Thead>
                                    <Table.Tbody>
                                        {data.items.map((item) => (
                                            <Table.Tr key={item.id}>
                                                <Table.Td>
                                                    <span className={styles.quoteNumber}>
                                                        {item.quoteNumber}
                                                    </span>
                                                </Table.Td>
                                                <Table.Td>
                                                    <div className={styles.customerInfo}>
                                                        <div className={styles.customerName}>
                                                            {item.customerName || 'N/A'}
                                                        </div>
                                                        <div className={styles.customerEmail}>
                                                            {item.customerEmail}
                                                        </div>
                                                    </div>
                                                </Table.Td>
                                                <Table.Td>
                                                    <Badge
                                                        color={getQuoteStatusColor(item.status)}
                                                        variant="light"
                                                    >
                                                        {formatQuoteStatus(item.status)}
                                                    </Badge>
                                                </Table.Td>
                                                <Table.Td>
                                                    <Badge
                                                        color={getScenarioColor(item.scenario)}
                                                        variant="light"
                                                    >
                                                        {formatQuoteScenario(item.scenario)}
                                                    </Badge>
                                                </Table.Td>
                                                <Table.Td>
                                                    <div className={styles.itemCount}>
                                                        <span>{item.itemCount} total</span>
                                                        {item.outOfStockCount > 0 && (
                                                            <span className={styles.outOfStock}>
                                                                {item.outOfStockCount} out of stock
                                                            </span>
                                                        )}
                                                    </div>
                                                </Table.Td>
                                                <Table.Td>
                                                    <span className={styles.amount}>
                                                        {formatCurrency(
                                                            item.grandTotal,
                                                            item.currency,
                                                        )}
                                                    </span>
                                                </Table.Td>
                                                <Table.Td>
                                                    {formatQuoteDate(item.createdAt)}
                                                </Table.Td>
                                                <Table.Td>
                                                    <Button
                                                        size="xs"
                                                        variant="light"
                                                        onClick={() => handleViewQuote(item.id)}
                                                    >
                                                        View
                                                    </Button>
                                                </Table.Td>
                                            </Table.Tr>
                                        ))}
                                    </Table.Tbody>
                                </Table>
                            </div>

                            <div className={styles.pagination}>
                                <Pagination
                                    total={Math.ceil(data.total / filters.limit)}
                                    value={filters.page}
                                    onChange={actions.setPage}
                                />
                                <span className={styles.paginationInfo}>
                                    Showing {(filters.page - 1) * filters.limit + 1} to{' '}
                                    {Math.min(filters.page * filters.limit, data.total)} of{' '}
                                    {data.total} quotes
                                </span>
                            </div>
                        </>
                    ) : (
                        <div className={styles.emptyState}>
                            <p>No quotes found</p>
                            {(filters.status ||
                                filters.scenario ||
                                filters.search ||
                                filters.dateRange[0] ||
                                filters.dateRange[1]) && (
                                <Button
                                    variant="subtle"
                                    onClick={() => {
                                        actions.setStatus(undefined);
                                        actions.setScenario(undefined);
                                        actions.setSearch('');
                                        actions.setDateRange([null, null]);
                                    }}
                                >
                                    Clear filters
                                </Button>
                            )}
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
