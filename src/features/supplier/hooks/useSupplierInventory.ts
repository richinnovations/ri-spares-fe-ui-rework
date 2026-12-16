'use client';

// Supplier inventory list, via TanStack Query. Data access lives in supplierService; this
// hook just wires it to the cache and threads the AbortSignal for auto-cancellation.

import { useQuery } from '@tanstack/react-query';
import { supplierService, type InventoryItem } from '@/features/supplier/services/supplierService';
import { qk } from '@/lib/api/queryKeys';

export function useSupplierInventory() {
  return useQuery<InventoryItem[]>({
    queryKey: qk.supplier.inventory(),
    queryFn: ({ signal }) => supplierService.getInventory(signal),
  });
}
