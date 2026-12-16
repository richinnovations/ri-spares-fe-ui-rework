'use client';

import { useParams } from 'next/navigation';
import ProductDetailPage from '@/features/product/components/ProductDetailPage';

export default function ProductPage() {
    const params = useParams();
    const id = typeof params.id === 'string' ? params.id : '';

    return <ProductDetailPage id={id} />;
}
