/**
 * Product Detail by RFQ ID Page
 *
 * Route: /admin/quotes/products/rfq/:rfqId
 *
 * Used after a product has been turned into an aggregated RFQ.
 * Drives the rest of the lifecycle: RFQ_SENT → RESPONDED → FINALIZED → DELIVERED.
 */

import ProductDetailByRfqPage from '@/features/admin/components/quotes/ProductDetailByRfqPage';

interface Props {
    params: Promise<{ rfqId: string }>;
}

export default async function AdminProductByRfqPage({ params }: Props) {
    const { rfqId } = await params;
    return <ProductDetailByRfqPage rfqId={rfqId} />;
}
