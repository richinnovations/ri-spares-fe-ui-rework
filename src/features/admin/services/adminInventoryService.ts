// src/features/admin/services/adminInventoryService.ts
//
// Admin manages platform-internal inventory via /admin/inventory*. Same
// delegated backend logic as supplier inventory, so shapes match.
//
// Paths:
//   list       GET    /admin/inventory
//   create     POST   /admin/inventory/item
//   update     PATCH  /admin/inventory/:id
//   delete     DELETE /admin/inventory/:id
//   upload     POST   /admin/inventory/upload  (multipart)
//   catalog dd GET    /admin/catalog/items

import { serverApi } from '@/lib/api/client';
import { digArray, digObject, digTotal, shapeError } from '@/lib/api/unwrap';
import type {
  InventoryItem,
  CreateInventoryInput,
  UpdateInventoryInput,
  CatalogItemOption,
} from '@/features/supplier/types/inventory.types';
import type { InventoryUploadResult } from '../types/admin.types';

interface ListResult {
  items: InventoryItem[];
  total: number;
}

function normalizeUploadResult(payload: unknown): InventoryUploadResult {
  const obj = digObject<Partial<InventoryUploadResult>>(payload, 'processed')
    ?? digObject<Partial<InventoryUploadResult>>(payload, 'total')
    ?? digObject<Partial<InventoryUploadResult>>(payload, 'message');

  const src = (obj ?? {}) as Partial<InventoryUploadResult>;
  return {
    message: src.message ?? 'Upload complete',
    total: Number(src.total ?? 0),
    processed: Number(src.processed ?? 0),
    failed: Number(src.failed ?? 0),
    errors: Array.isArray(src.errors) ? src.errors : [],
  };
}

export const adminInventoryService = {
  /** GET /admin/inventory?page&limit */
  list: async (page = 1, limit = 20): Promise<ListResult> => {
    const endpoint = '/admin/inventory';
    const { data } = await serverApi.get(endpoint, { params: { page, limit } });
    const items = digArray<InventoryItem>(data);
    if (!items) throw shapeError('admin-inventory', `GET ${endpoint}`, data);
    return { items, total: digTotal(data, items.length) };
  },

  /** GET /admin/catalog/items — dropdown source for "Add Inventory". */
  catalogItems: async (): Promise<CatalogItemOption[]> => {
    const endpoint = '/admin/catalog/items';
    const { data } = await serverApi.get(endpoint);
    const items = digArray<CatalogItemOption>(data);
    if (!items) throw shapeError('admin-inventory', `GET ${endpoint}`, data);
    return items;
  },

  /** POST /admin/inventory/item */
  create: async (input: CreateInventoryInput): Promise<InventoryItem> => {
    const endpoint = '/admin/inventory/item';
    const { data } = await serverApi.post(endpoint, input);
    const item = digObject<InventoryItem>(data);
    if (!item) throw shapeError('admin-inventory', `POST ${endpoint}`, data);
    return item;
  },

  /** PATCH /admin/inventory/:id */
  update: async (id: string, input: UpdateInventoryInput): Promise<InventoryItem> => {
    const endpoint = `/admin/inventory/${id}`;
    const { data } = await serverApi.patch(endpoint, input);
    const item = digObject<InventoryItem>(data);
    if (!item) throw shapeError('admin-inventory', `PATCH ${endpoint}`, data);
    return item;
  },

  /** DELETE /admin/inventory/:id */
  remove: async (id: string): Promise<void> => {
    await serverApi.delete(`/admin/inventory/${id}`);
  },

  /** POST /admin/inventory/upload — bulk Excel/CSV. */
  uploadInventory: async (file: File): Promise<InventoryUploadResult> => {
    const form = new FormData();
    form.append('file', file);
    const { data } = await serverApi.post('/admin/inventory/upload', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return normalizeUploadResult(data);
  },
};