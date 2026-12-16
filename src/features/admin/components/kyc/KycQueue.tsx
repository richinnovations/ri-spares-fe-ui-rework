/**
 * KYC Queue Component
 * 
 * Displays list of KYC applications with filtering, search, and pagination.
 * Allows admins to review supplier KYC submissions.
 */

'use client';

import { useRouter } from 'next/navigation';
import { Table, TextInput, Tabs, Badge, Button, Pagination, Skeleton, Alert } from '@mantine/core';
import { DatePickerInput } from '@mantine/dates';
import { MdSearch, MdRefresh } from 'react-icons/md';
import { useKycQueue } from '../../hooks/useKycQueue';
import { formatKycStatus, getKycStatusColor } from '../../helpers/kycHelpers';
import type { KycStatus } from '../../types/admin.types';
import styles from './KycQueue.module.scss';

const statusTabs: Array<{ value: KycStatus | 'ALL'; label: string }> = [
  { value: 'ALL', label: 'All' },
  { value: 'PENDING_REVIEW', label: 'Pending Review' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'REJECTED', label: 'Rejected' },
  { value: 'RESUBMIT_REQUIRED', label: 'Resubmit Required' },
];

export default function KycQueue() {
  const router = useRouter();
  const { data, loading, error, filters, actions } = useKycQueue();

  const handleStatusChange = (value: string | null) => {
    actions.setStatus(value === 'ALL' ? undefined : (value as KycStatus));
  };

  const handleReview = (supplierId: string) => {
    router.push(`/admin/kyc/${supplierId}`);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (error) {
    return (
      <div className={styles.kycQueue}>
        <div className={styles.header}>
          <h2>KYC Applications</h2>
        </div>
        <Alert color="red" title="Error loading KYC applications" className={styles.errorAlert}>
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
    <div className={styles.kycQueue}>
      <div className={styles.header}>
        <h2>KYC Applications</h2>
        <Button 
          onClick={actions.refetch} 
          leftSection={<MdRefresh />}
          variant="subtle"
          loading={loading}
        >
          Refresh
        </Button>
      </div>

      <div className={styles.filters}>
        <Tabs 
          value={filters.status || 'ALL'} 
          onChange={handleStatusChange}
          className={styles.statusTabs}
        >
          <Tabs.List>
            {statusTabs.map(tab => (
              <Tabs.Tab key={tab.value} value={tab.value}>
                {tab.label}
              </Tabs.Tab>
            ))}
          </Tabs.List>
        </Tabs>

        <div className={styles.searchRow}>
          <TextInput
            placeholder="Search by business name or email..."
            value={filters.search}
            onChange={(e) => actions.setSearch(e.currentTarget.value)}
            leftSection={<MdSearch size={20} />}
            className={styles.searchInput}
          />

          <DatePickerInput
            type="range"
            placeholder="Filter by submission date"
            value={filters.dateRange}
            onChange={actions.setDateRange}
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
                  <Table.Th>Business Name</Table.Th>
                  <Table.Th>Email</Table.Th>
                  <Table.Th>Submitted</Table.Th>
                  <Table.Th>Documents</Table.Th>
                  <Table.Th>Status</Table.Th>
                  <Table.Th>Actions</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {data.items.map(item => (
                  <Table.Tr key={item.id}>
                    <Table.Td>{item.businessName}</Table.Td>
                    <Table.Td>{item.email}</Table.Td>
                    <Table.Td>
                      {item.submittedAt ? formatDate(item.submittedAt) : '-'}
                    </Table.Td>
                    <Table.Td>{item.documentCount}</Table.Td>
                    <Table.Td>
                      <Badge color={getKycStatusColor(item.status)} variant="light">
                        {formatKycStatus(item.status)}
                      </Badge>
                    </Table.Td>
                    <Table.Td>
                      <Button
                        size="xs"
                        variant="light"
                        onClick={() => handleReview(item.supplierId)}
                      >
                        Review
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
              {Math.min(filters.page * filters.limit, data.total)} of {data.total} applications
            </span>
          </div>
        </>
      ) : (
        <div className={styles.emptyState}>
          <p>No KYC applications found</p>
          {(filters.status || filters.search || filters.dateRange[0] || filters.dateRange[1]) && (
            <Button 
              variant="subtle" 
              onClick={() => {
                actions.setStatus(undefined);
                actions.setSearch('');
                actions.setDateRange([null, null]);
              }}
            >
              Clear filters
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
