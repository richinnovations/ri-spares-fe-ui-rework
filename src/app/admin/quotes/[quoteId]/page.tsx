/**
 * Quote Detail Page
 * 
 * Two-panel layout for viewing and managing individual quotes.
 * Left: Quote information, Right: Action panel.
 */

'use client';

import { use, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Loader, Alert } from '@mantine/core';
import { MdArrowBack, MdWarning } from 'react-icons/md';
import { useQuoteDetail } from '@/features/admin/hooks/useQuoteDetail';
import QuoteDetail from '@/features/admin/components/quotes/QuoteDetail';
import QuoteActionPanel from '@/features/admin/components/quotes/QuoteActionPanel';
import RfqDistributionModal from '@/features/admin/components/quotes/RfqDistributionModal';
import PriceFinalizationModal from '@/features/admin/components/quotes/PriceFinalizationModal';
import { getOutOfStockItems } from '@/features/admin/helpers/quoteHelpers';
import styles from './page.module.scss';
import { useActiveSuppliers } from '@/features/admin/hooks/useActiveSuppliers';

interface PageProps {
  params: Promise<{
    quoteId: string;
  }>;
}

export default function QuoteDetailPage({ params }: PageProps) {
  const router = useRouter();
  const { quoteId } = use(params);

  const {
    quote,
    loading,
    error,
    actions,
    actionStates,
    supplierResponses,
  } = useQuoteDetail(quoteId);

  // Modal states
  const [rfqModalOpen, setRfqModalOpen] = useState(false);
  const [finalizeModalOpen, setFinalizeModalOpen] = useState(false);
  const { suppliers, loading: suppliersLoading } = useActiveSuppliers(rfqModalOpen);


  const handleDistributeRfq = () => {
    setRfqModalOpen(true);
  };

  const handleFinalizePricing = () => {
    setFinalizeModalOpen(true);
  };

  const handleSendToCustomer = async () => {
    if (confirm('Are you sure you want to send this quote to the customer?')) {
      await actions.sendToCustomer();
    }
  };

  const outOfStockItems = quote ? getOutOfStockItems(quote) : [];

  if (loading) {
    return (
      <div className={styles.loadingState}>
        <Loader size="lg" />
        <p>Loading quote...</p>
      </div>
    );
  }

  if (error || !quote) {
    return (
      <div className={styles.errorState}>
        <Alert icon={<MdWarning size={20} />} color="red" title="Error Loading Quote">
          {error || 'Failed to load quote'}
        </Alert>
        <Button
          leftSection={<MdArrowBack size={18} />}
          variant="light"
          onClick={() => router.push('/admin/quotes')}
          mt="md"
        >
          Back to Quote Queue
        </Button>
      </div>
    );
  }

  return (
    <div className={styles.detailPage}>
      <div className={styles.header}>
        <Button
          leftSection={<MdArrowBack size={18} />}
          variant="subtle"
          onClick={() => router.push('/admin/quotes')}
        >
          Back to Queue
        </Button>
        <h1>Quote Details</h1>
      </div>

      <div className={styles.content}>
        <div className={styles.leftPanel}>
          <QuoteDetail quote={quote} />
        </div>

        <div className={styles.rightPanel}>
          <QuoteActionPanel
            quote={quote}
            onDistributeRfq={handleDistributeRfq}
            onFinalizePricing={handleFinalizePricing}
            onSendToCustomer={handleSendToCustomer}
            distributing={actionStates.distributing}
            finalizing={actionStates.finalizing}
            sending={actionStates.sending}
          />
        </div>
      </div>

      {/* RFQ Distribution Modal */}
      <RfqDistributionModal
        opened={rfqModalOpen}
        onClose={() => setRfqModalOpen(false)}
        onDistribute={actions.distributeRfq}
        loading={actionStates.distributing || suppliersLoading}
        outOfStockItems={outOfStockItems}
        availableSuppliers={suppliers}
      />

      {/* Price Finalization Modal */}
      <PriceFinalizationModal
        opened={finalizeModalOpen}
        onClose={() => setFinalizeModalOpen(false)}
        onFinalize={actions.finalizePricing}
        loading={actionStates.finalizing}
        quoteId={quote.id}
        currency={quote.currency}
      />
    </div>
  );
}
