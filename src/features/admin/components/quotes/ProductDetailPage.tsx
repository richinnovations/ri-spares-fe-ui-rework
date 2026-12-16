/**
 * Product Detail Page (groupKey mode — PENDING products)
 *
 * Wraps `ProductDetail` and `ProductActionPanel` for products that haven't
 * been turned into an RFQ yet. After successful Distribute RFQ, redirects
 * to the rfqId-based detail page where the rest of the lifecycle plays out.
 */

'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Alert, Button, Skeleton } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { MdArrowBack, MdRefresh } from 'react-icons/md';

import ProductDetail from './ProductDetail';
import ProductActionPanel from './ProductActionPanel';
import AggregatedRfqDistributionModal from './AggregatedRfqDistributionModal';
import { useProductQueue } from '../../hooks/useProductQueue';
import { useActiveSuppliers } from '../../hooks/useActiveSuppliers';
import {
    formatProductIdentity,
    unifyFromGroup,
} from '../../helpers/quoteHelpers';

interface Props {
    groupKey: string;
}

export default function ProductDetailPage({ groupKey }: Props) {
    const router = useRouter();
    const { data, loading, error, actions } = useProductQueue();
    const { suppliers, loading: suppliersLoading } = useActiveSuppliers(true);
    const [modalOpen, setModalOpen] = useState(false);

    const decodedKey = useMemo(() => {
        try {
            return decodeURIComponent(groupKey);
        } catch {
            return groupKey;
        }
    }, [groupKey]);

    const group = useMemo(
        () => data?.items.find((g) => g.groupKey === decodedKey) ?? null,
        [data, decodedKey],
    );

    const product = useMemo(
        () => (group ? unifyFromGroup(group) : null),
        [group],
    );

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

    if (loading) {
        return (
            <div style={{ padding: 24 }}>
                <Skeleton height={60} mb="md" />
                <Skeleton height={300} mb="md" />
                <Skeleton height={300} />
            </div>
        );
    }

    if (error) {
        return (
            <div style={{ padding: 24 }}>
                <Alert color="red" title="Error loading product">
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

    if (!group || !product) {
        return (
            <div style={{ padding: 24 }}>
                <Alert color="yellow" title="Product not found">
                    This product is no longer pending — it may have already been
                    distributed in an RFQ.
                </Alert>
                <Button
                    variant="light"
                    color="yellow"
                    mt="md"
                    leftSection={<MdArrowBack />}
                    onClick={() => router.push('/admin/quotes')}
                >
                    Back to Quote Management
                </Button>
            </div>
        );
    }

    const handleDistributed = (rfqId: string, rfqNumber: string) => {
        notifications.show({
            title: 'RFQ Distributed',
            message: `Aggregated RFQ ${rfqNumber} sent to suppliers`,
            color: 'green',
        });
        router.push(`/admin/quotes/products/rfq/${rfqId}`);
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
                {formatProductIdentity(product)}
            </h2>

            <div style={layoutStyle}>
                <div style={{ minWidth: 0 }}>
                    <ProductDetail product={product} status="PENDING" />
                </div>
                <div>
                    <ProductActionPanel
                        product={product}
                        status="PENDING"
                        onDistributeRfq={() => setModalOpen(true)}
                        distributing={false}
                    />
                </div>
            </div>

            <AggregatedRfqDistributionModal
                opened={modalOpen}
                onClose={() => setModalOpen(false)}
                onDistributed={handleDistributed}
                product={group}
                availableSuppliers={suppliersLoading ? [] : supplierOptions}
            />
        </div>
    );
}

const layoutStyle: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr) 320px',
    gap: '1.5rem',
    alignItems: 'start',
};
