// src/features/supplier/services/supplierInventoryService.ts
//
// "Products" = supplier inventory. Supplier is resolved from the JWT on read
// routes. On create the row is keyed by catalogItemId (which already belongs to
// the supplier), so we never send a supplier id from the client.
//
// SECURITY NOTE (backend): the create/update/delete routes
//   POST   /supplier/upload/inventory/item
//   PATCH  /supplier/upload/inventory/:id
//   DELETE /supplier/upload/inventory/:id
// currently have NO JwtGuard. Add @UseGuards(JwtGuard) to all three and derive
// the supplier from the token — until then these are open to unauthenticated
// callers regardless of this frontend.

import { serverApi } from '@/lib/api/client';
import { digArray, digObject, digTotal, shapeError } from '@/lib/api/unwrap';
import type {
  InventoryItem,
  CreateInventoryInput,
  UpdateInventoryInput,
  CatalogItemOption,
} from '../types/inventory.types';

interface ListResult {
  items: InventoryItem[];
  total: number;
}

export const supplierInventoryService = {
  /** GET /supplier/inventory?page&limit */
  list: async (page = 1, limit = 20): Promise<ListResult> => {
    const endpoint = '/supplier/inventory';
    const { data } = await serverApi.get(endpoint, { params: { page, limit } });
    const items = digArray<InventoryItem>(data);
    if (!items) throw shapeError('inventory', `GET ${endpoint}`, data);
    return { items, total: digTotal(data, items.length) };
  },

  /** GET /supplier/catalogitems — dropdown source for "Add Inventory". */
  catalogItems: async (): Promise<CatalogItemOption[]> => {
    const endpoint = '/supplier/catalogitems';
    const { data } = await serverApi.get(endpoint);
    const items = digArray<CatalogItemOption>(data);
    if (!items) throw shapeError('inventory', `GET ${endpoint}`, data);
    return items;
  },

  /** POST /supplier/upload/inventory/item */
  create: async (input: CreateInventoryInput): Promise<InventoryItem> => {
    const endpoint = '/supplier/upload/inventory/item';
    const { data } = await serverApi.post(endpoint, input);
    const item = digObject<InventoryItem>(data);
    if (!item) throw shapeError('inventory', `POST ${endpoint}`, data);
    return item;
  },

  /** PATCH /supplier/upload/inventory/:id */
  update: async (id: string, input: UpdateInventoryInput): Promise<InventoryItem> => {
    const endpoint = `/supplier/upload/inventory/${id}`;
    const { data } = await serverApi.patch(endpoint, input);
    const item = digObject<InventoryItem>(data);
    if (!item) throw shapeError('inventory', `PATCH ${endpoint}`, data);
    return item;
  },

  /** DELETE /supplier/upload/inventory/:id */
  remove: async (id: string): Promise<void> => {
    await serverApi.delete(`/supplier/upload/inventory/${id}`);
  },
};