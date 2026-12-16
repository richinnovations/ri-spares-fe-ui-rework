'use client';

// Supplier catalog list, via TanStack Query. Data access lives in supplierService; this
// hook just wires it to the cache and threads the AbortSignal for auto-cancellation.

import { useQuery } from '@tanstack/react-query';
import { supplierService, type CatalogItem } from '@/features/supplier/services/supplierService';
import { qk } from '@/lib/api/queryKeys';

export function useSupplierCatalog() {
  return useQuery<CatalogItem[]>({
    queryKey: qk.supplier.catalog(),
    queryFn: ({ signal }) => supplierService.getCatalog(signal),
  });
}
