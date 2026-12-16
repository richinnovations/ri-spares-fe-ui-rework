/**
 * Product Detail by Group Key Page
 *
 * Route: /admin/quotes/products/:groupKey
 *
 * Used for PENDING products that haven't been turned into an RFQ yet.
 * After Distribute RFQ, redirects to /admin/quotes/products/rfq/[rfqId].
 */

import ProductDetailPage from '@/features/admin/components/quotes/ProductDetailPage';

interface Props {
    params: Promise<{ groupKey: string }>;
}

export default async function AdminProductByGroupKeyPage({ params }: Props) {
    const { groupKey } = await params;
    return <ProductDetailPage groupKey={groupKey} />;
}