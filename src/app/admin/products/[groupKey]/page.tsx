/**
 * Product Detail Page
 *
 * Route: /admin/quotes/products/:groupKey
 */

import ProductDetailPage from '@/features/admin/components/quotes/ProductDetailPage';

interface Props {
    params: Promise<{ groupKey: string }>;
}

export default async function AdminProductDetailPage({ params }: Props) {
    const { groupKey } = await params;
    return <ProductDetailPage groupKey={groupKey} />;
}
