/**
 * KYC Action Panel Component
 * 
 * Right panel for KYC review page showing supplier info,
 * document checklist, and action buttons.
 */

'use client';

import { useState } from 'react';
import { Button, Badge, Divider, Paper, Text } from '@mantine/core';
import { MdCheckCircle, MdCancel, MdRefresh, MdEmail, MdBusiness, MdPhone, MdQrCode } from 'react-icons/md';
import type { KycRecord } from '../../types/admin.types';
import {
  formatKycStatus,
  getKycStatusColor,
  formatKycDateTime,
  canReviewKyc,
  hasAllRequiredDocuments,
  getMissingDocuments,
  formatDocumentType,
} from '../../helpers/kycHelpers';
import KycApproveModal from './KycApproveModal';
import KycRejectModal from './KycRejectModal';
import KycResubmitModal from './KycResubmitModal';
import styles from './KycActionPanel.module.scss';

interface KycActionPanelProps {
  record: KycRecord;
  onApprove: (data: { note?: string; expiresAt?: string }) => Promise<void>;
  onReject: (data: { reason: string; allowResubmit?: boolean }) => Promise<void>;
  onRequestResubmit: (data: {
    flaggedDocuments: Array<{ documentId: string; reason: string }>;
    note?: string;
  }) => Promise<void>;
  approving: boolean;
  rejecting: boolean;
  requestingResubmit: boolean;
}

export default function KycActionPanel({
  record,
  onApprove,
  onReject,
  onRequestResubmit,
  approving,
  rejecting,
  requestingResubmit,
}: KycActionPanelProps) {
  const [approveModalOpen, setApproveModalOpen] = useState(false);
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [resubmitModalOpen, setResubmitModalOpen] = useState(false);

  const canReview = canReviewKyc(record.status);
  const allDocsSubmitted = hasAllRequiredDocuments(record.documents);
  const missingDocs = getMissingDocuments(record.documents);
  const supplier = record.supplier;

  const handleApprove = async (data: { note?: string; expiresAt?: string }) => {
    await onApprove(data);
    setApproveModalOpen(false);
  };

  const handleReject = async (data: { reason: string; allowResubmit?: boolean }) => {
    await onReject(data);
    setRejectModalOpen(false);
  };

  const handleRequestResubmit = async (data: {
    flaggedDocuments: Array<{ documentId: string; reason: string }>;
    note?: string;
  }) => {
    await onRequestResubmit(data);
    setResubmitModalOpen(false);
  };

  return (
    <>
      <div className={styles.actionPanel}>
        <Paper className={styles.section}>
          <div className={styles.header}>
            <h3>Supplier Information</h3>
            <Badge color={getKycStatusColor(record.status)}>
              {formatKycStatus(record.status)}
            </Badge>
          </div>

          <div className={styles.infoGrid}>
            <div className={styles.infoItem}>
              <MdBusiness className={styles.icon} />
              <div>
                <Text size="xs" c="dimmed">Business Name</Text>
                <Text size="sm" fw={500}>
                  {supplier?.businessName || '—'}
                </Text>
              </div>
            </div>

            <div className={styles.infoItem}>
              <MdEmail className={styles.icon} />
              <div>
                <Text size="xs" c="dimmed">Email</Text>
                <Text size="sm" fw={500}>
                  {supplier?.email || '—'}
                </Text>
              </div>
            </div>

            {supplier?.supplierCode && (
              <div className={styles.infoItem}>
                <MdQrCode className={styles.icon} />
                <div>
                  <Text size="xs" c="dimmed">Supplier Code</Text>
                  <Text size="sm">{supplier.supplierCode}</Text>
                </div>
              </div>
            )}

            {supplier?.phone && (
              <div className={styles.infoItem}>
                <MdPhone className={styles.icon} />
                <div>
                  <Text size="xs" c="dimmed">Phone</Text>
                  <Text size="sm">{supplier.phone}</Text>
                </div>
              </div>
            )}

            {supplier?.status && (
              <div className={styles.infoItem}>
                <div>
                  <Text size="xs" c="dimmed">Supplier Status</Text>
                  <Badge size="sm" variant="light">{supplier.status}</Badge>
                </div>
              </div>
            )}
          </div>
        </Paper>

        <Divider />

        <Paper className={styles.section}>
          <h3>Document Checklist</h3>

          <div className={styles.checklist}>
            <div className={styles.checklistItem}>
              <Text size="sm" fw={500}>Total Documents</Text>
              <Badge>{record.documents.length}</Badge>
            </div>

            <div className={styles.checklistItem}>
              <Text size="sm" fw={500}>Required Documents</Text>
              <Badge color={allDocsSubmitted ? 'green' : 'orange'}>
                {allDocsSubmitted ? 'Complete' : 'Incomplete'}
              </Badge>
            </div>

            {!allDocsSubmitted && missingDocs.length > 0 && (
              <div className={styles.missingDocs}>
                <Text size="xs" c="dimmed">Missing:</Text>
                {missingDocs.map(docType => (
                  <Badge key={docType} size="xs" color="red" variant="light">
                    {formatDocumentType(docType)}
                  </Badge>
                ))}
              </div>
            )}

            {record.documents.some(doc => doc.flaggedReason) && (
              <div className={styles.checklistItem}>
                <Text size="sm" fw={500}>Flagged Documents</Text>
                <Badge color="orange">
                  {record.documents.filter(doc => doc.flaggedReason).length}
                </Badge>
              </div>
            )}
          </div>
        </Paper>

        <Divider />

        <Paper className={styles.section}>
          <h3>Review History</h3>

          <div className={styles.history}>
            <div className={styles.historyItem}>
              <Text size="xs" c="dimmed">Submitted</Text>
              <Text size="sm">
                {formatKycDateTime(record.submittedAt || record.createdAt)}
              </Text>
            </div>

            {record.reviewedAt && (
              <div className={styles.historyItem}>
                <Text size="xs" c="dimmed">Last Reviewed</Text>
                <Text size="sm">{formatKycDateTime(record.reviewedAt)}</Text>
              </div>
            )}

            {record.rejectionReason && (
              <div className={styles.rejectionReason}>
                <Text size="xs" c="dimmed">Rejection Reason</Text>
                <Text size="sm" c="red">{record.rejectionReason}</Text>
              </div>
            )}
          </div>
        </Paper>

        <Divider />

        <div className={styles.actions}>
          {canReview ? (
            <>
              <Button
                leftSection={<MdCheckCircle size={18} />}
                color="green"
                fullWidth
                onClick={() => setApproveModalOpen(true)}
                loading={approving}
                disabled={!allDocsSubmitted || rejecting || requestingResubmit}
              >
                Approve KYC
              </Button>

              {/* <Button
                leftSection={<MdRefresh size={18} />}
                color="blue"
                variant="light"
                fullWidth
                onClick={() => setResubmitModalOpen(true)}
                loading={requestingResubmit}
                disabled={approving || rejecting}
              >
                Request Resubmit
              </Button> */}

              <Button
                leftSection={<MdCancel size={18} />}
                color="red"
                variant="outline"
                fullWidth
                onClick={() => setRejectModalOpen(true)}
                loading={rejecting}
                disabled={approving || requestingResubmit}
              >
                Reject KYC
              </Button>
            </>
          ) : (
            <div className={styles.noActions}>
              <Text size="sm" c="dimmed" ta="center">
                This application has already been reviewed
              </Text>
            </div>
          )}
        </div>
      </div>

      <KycApproveModal
        opened={approveModalOpen}
        onClose={() => setApproveModalOpen(false)}
        onApprove={handleApprove}
        loading={approving}
      />

      <KycRejectModal
        opened={rejectModalOpen}
        onClose={() => setRejectModalOpen(false)}
        onReject={handleReject}
        loading={rejecting}
      />

      <KycResubmitModal
        opened={resubmitModalOpen}
        onClose={() => setResubmitModalOpen(false)}
        onRequestResubmit={handleRequestResubmit}
        documents={record.documents}
        loading={requestingResubmit}
      />
    </>
  );
}