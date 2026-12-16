/**
 * Product Detail Page (rfqId mode — multi-product aggregated RFQ)
 *
 * Renders all products in the RFQ. Admin picks suppliers per product
 * (compact expandable rows), then one Finalize button submits every
 * product's selection in a single call and delivers.
 */

'use client';

import { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Alert, Button, Skeleton } from '@mantine/core';
import { MdArrowBack, MdRefresh } from 'react-icons/md';

import ProductActionPanel from './ProductActionPanel';
import ProductFinalizePanel from './ProductFinalizePanel';
import { useAggregatedRfqDetail } from '../../hooks/useAggregatedRfqDetail';
import {
    deriveProductStatus,
    unifyAllFromRfq,
    unifyFromRfq, // still used for the action panel's single-product summary
} from '../../helpers/quoteHelpers';

interface Props {
    rfqId: string;
}

export default function ProductDetailByRfqPage({ rfqId }: Props) {
    const router = useRouter();
    const { data: rfq, loading, error, actions } = useAggregatedRfqDetail(rfqId);

    const products = useMemo(
        () => (rfq ? unifyAllFromRfq(rfq) : []),
        [rfq],
    );
    // Action panel still expects a single UnifiedProductView — give it a
    // roll-up using the first line for identity + RFQ-level counts.
    const summary = useMemo(
        () => (rfq ? unifyFromRfq(rfq) : null),
        [rfq],
    );
    const status = useMemo(() => deriveProductStatus(rfq), [rfq]);

    if (loading) {
        return (
            <div style={{ padding: 24 }}>
                <Skeleton height={60} mb="md" />
                <Skeleton height={300} mb="md" />
                <Skeleton height={300} />
            </div>
        );
    }

    if (error || !rfq || !summary) {
        return (
            <div style={{ padding: 24 }}>
                <Alert color="red" title="Error loading RFQ">
                    {error ?? 'RFQ not found'}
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
                <Button
                    variant="subtle"
                    leftSection={<MdArrowBack />}
                    onClick={() => router.push('/admin/quotes')}
                    mt="md"
                >
                    Back to Quote Management
                </Button>
            </div>
        );
    }

    const handleFinalized = () => {
        actions.refetch();
    };

    return (
        <div style={{ padding: '1.5rem' }}>
            <Button
                variant="subtle"
                leftSection={<MdArrowBack />}
                onClick={() => router.push('/admin/quotes')}
                size="sm"
                mb="md"
            >
                Back to Quote Management
            </Button>

            <h2 style={{ margin: '0 0 1rem 0' }}>
                {rfq.rfqNumber} — {products.length} product
                {products.length === 1 ? '' : 's'}
            </h2>

            <div style={layoutStyle}>
                <div style={{ minWidth: 0 }}>
                    <ProductFinalizePanel
                        rfqId={rfq.id}
                        rfqNumber={rfq.rfqNumber}
                        products={products}
                        status={status}
                        onFinalized={handleFinalized}
                    />
                </div>
                <div>
                    <ProductActionPanel
                        product={summary}
                        status={status}
                        rfq={rfq}
                    />
                </div>
            </div>
        </div>
    );
}

const layoutStyle: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr) 320px',
    gap: '1.5rem',
    alignItems: 'start',
};