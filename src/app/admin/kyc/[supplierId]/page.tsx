/**
 * KYC Review Page
 * 
 * Two-panel layout for reviewing individual KYC applications.
 * Left: Document viewer, Right: Action panel with supplier info.
 */

'use client';

import { use } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Loader, Alert } from '@mantine/core';
import { MdArrowBack, MdWarning } from 'react-icons/md';
import { useKycReview } from '@/features/admin/hooks/useKycReview';
import KycDocumentViewer from '@/features/admin/components/kyc/KycDocumentViewer';
import KycActionPanel from '@/features/admin/components/kyc/KycActionPanel';
import styles from './page.module.scss';

interface PageProps {
  params: Promise<{
    supplierId: string;
  }>;
}

export default function KycReviewPage({ params }: PageProps) {
  const router = useRouter();
  const { supplierId } = use(params);

  const {
    record,
    loading,
    error,
    actions,
    actionStates,
  } = useKycReview(supplierId);

  if (loading) {
    return (
      <div className={styles.loadingState}>
        <Loader size="lg" />
        <p>Loading KYC application...</p>
      </div>
    );
  }

  if (error || !record) {
    return (
      <div className={styles.errorState}>
        <Alert icon={<MdWarning size={20} />} color="red" title="Error Loading KYC">
          {error || 'Failed to load KYC record'}
        </Alert>
        <Button
          leftSection={<MdArrowBack size={18} />}
          variant="light"
          onClick={() => router.push('/admin/kyc')}
          mt="md"
        >
          Back to KYC Queue
        </Button>
      </div>
    );
  }

  return (
    <div className={styles.reviewPage}>
      <div className={styles.header}>
        <Button
          leftSection={<MdArrowBack size={18} />}
          variant="subtle"
          onClick={() => router.push('/admin/kyc')}
        >
          Back to Queue
        </Button>
        <h1>KYC Review</h1>
      </div>

      <div className={styles.content}>
        <div className={styles.leftPanel}>
          <div className={styles.panelHeader}>
            <h2>Documents</h2>
            <span className={styles.count}>{record.documents.length} files</span>
          </div>
          <KycDocumentViewer documents={record.documents} />
        </div>

        <div className={styles.rightPanel}>
          <KycActionPanel
            record={record}
            onApprove={actions.approve}
            onReject={actions.reject}
            onRequestResubmit={actions.requestResubmit}
            approving={actionStates.approving}
            rejecting={actionStates.rejecting}
            requestingResubmit={actionStates.requestingResubmit}
          />
        </div>
      </div>
    </div>
  );
}
