'use client';

import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { qk } from '@/lib/api/queryKeys';
import type { MappedProduct } from '@/features/search/services/searchService';
import { productService } from '../services/productService';
import { normalizeProduct, readProductHandoff } from '../utils/product.utils';
import type { NormalizedProduct, Product } from '../types/product.types';

/**
 * Product for the detail route. Listing clicks hand the full product over via
 * sessionStorage (no refetch); deep links fall back to a part-number lookup.
 * The page renders its own inline error state, so the global toast is off.
 */
export function useProductDetail(id: string) {
  const query = useQuery<MappedProduct | null>({
    queryKey: qk.product.detail(id),
    // The handoff check lives INSIDE the queryFn (not initialData) so the first
    // client render matches the SSR loader — reading sessionStorage during
    // render caused a hydration mismatch.
    queryFn: ({ signal }) => {
      const handoff = readProductHandoff(id);
      if (handoff) return handoff;
      return productService.getProductById(id, signal);
    },
    enabled: !!id,
    meta: { suppressGlobalError: true },
  });

  const product = query.data ?? null;

  const normalized: NormalizedProduct | null = useMemo(
    // MappedProduct is the backend blob; Product is the loose page-level shape
    // normalizeProduct reads. Single boundary cast — the util tolerates gaps.
    () => (product ? normalizeProduct(product as unknown as Product) : null),
    [product],
  );

  return { ...query, product, normalized };
}
