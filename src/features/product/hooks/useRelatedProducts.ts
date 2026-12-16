'use client';

import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { qk } from '@/lib/api/queryKeys';
import type { MappedProduct } from '@/features/search/services/searchService';
import type { ListingCard } from '@/features/search/types/listing.types';
import { toPrimaryCard } from '@/features/search/utils/sectioning';
import { productService } from '../services/productService';
import { buildRailItems } from '../utils/product.utils';

/**
 * Cards for the Related Products rail: fetched related parts merged with the
 * product's own aftermarket options, deduped, excluding the product itself.
 */
export function useRelatedProducts(product: MappedProduct | null, partNo: string, brand: string) {
  const query = useQuery<ListingCard[]>({
    queryKey: qk.product.related(partNo, brand),
    queryFn: async ({ signal }) => {
      const related = await productService.getRelatedParts(partNo, brand, signal);
      return related.map((p) => toPrimaryCard(p, 'compatible'));
    },
    enabled: !!partNo && !!brand,
    meta: { suppressGlobalError: true },
  });

  const items = useMemo(
    () => buildRailItems(product, query.data ?? []),
    [product, query.data],
  );

  return { ...query, items };
}
