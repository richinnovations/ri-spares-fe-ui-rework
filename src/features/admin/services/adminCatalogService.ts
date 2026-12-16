// src/features/admin/services/adminCatalogService.ts
//
// Admin manages platform-internal catalog via /admin/catalog*. Same delegated
// backend logic as supplier catalog, so shapes match — reuse supplier types.
//
// Paths:
//   list    GET    /admin/catalog?page&limit
//   create  POST   /admin/catalog/item
//   update  PATCH  /admin/catalog/item/:id
//   delete  DELETE /admin/catalog/item/:id?hard=
//   upload  POST   /admin/catalog/upload  (multipart)

import { serverApi } from '@/lib/api/client';
import { digArray, digObject, digTotal, shapeError } from '@/lib/api/unwrap';
// import type {
//   CatalogItem,
//   CreateCatalogInput,
//   UpdateCatalogInput,
// } from '@/features/supplier/types/catalog.types';
// import type { CatalogUploadResult } from '../types/admin.types';
import type {
  CatalogItem,

  CatalogUploadResult,
} from '../types/admin.types';
import { CreateCatalogInput, UpdateCatalogInput } from '@/features/supplier/types/catalog.types';

interface ListResult {
  items: CatalogItem[];
  total: number;
}

/**
 * The upload endpoint returns a summary. Depending on the interceptor it may be
 * wrapped ({ success, data: {...} }) or flat. digObject peels the envelope by
 * looking for a known summary key; we then coerce numeric fields defensively.
 */
function normalizeUploadResult(payload: unknown): CatalogUploadResult {
  const obj = digObject<Partial<CatalogUploadResult>>(payload, 'processed')
    // fall back to other identifying keys the summary is sure to have
    ?? digObject<Partial<CatalogUploadResult>>(payload, 'total')
    ?? digObject<Partial<CatalogUploadResult>>(payload, 'message');

  const src = (obj ?? {}) as Partial<CatalogUploadResult>;
  return {
    message: src.message ?? 'Upload complete',
    total: Number(src.total ?? 0),
    processed: Number(src.processed ?? 0),
    failed: Number(src.failed ?? 0),
    errors: Array.isArray(src.errors) ? src.errors : [],
  };
}

export const adminCatalogService = {
  /** GET /admin/catalog?page&limit */
  list: async (page = 1, limit = 20): Promise<ListResult> => {
    const endpoint = '/admin/catalog';
    const { data } = await serverApi.get(endpoint, { params: { page, limit } });
    const items = digArray<CatalogItem>(data);
    if (!items) throw shapeError('admin-catalog', `GET ${endpoint}`, data);
    return { items, total: digTotal(data, items.length) };
  },

  /** POST /admin/catalog/item */
  create: async (input: CreateCatalogInput): Promise<CatalogItem> => {
    const endpoint = '/admin/catalog/item';
    const { data } = await serverApi.post(endpoint, input);
    const item = digObject<CatalogItem>(data);
    if (!item) throw shapeError('admin-catalog', `POST ${endpoint}`, data);
    return item;
  },

  /** PATCH /admin/catalog/item/:id */
  update: async (id: string, input: UpdateCatalogInput): Promise<CatalogItem> => {
    const endpoint = `/admin/catalog/item/${id}`;
    const { data } = await serverApi.patch(endpoint, input);
    const item = digObject<CatalogItem>(data);
    if (!item) throw shapeError('admin-catalog', `PATCH ${endpoint}`, data);
    return item;
  },

  /** DELETE /admin/catalog/item/:id?hard= */
  remove: async (id: string, hard = false): Promise<void> => {
    await serverApi.delete(`/admin/catalog/item/${id}`, {
      params: hard ? { hard: 'true' } : undefined,
    });
  },

  /** POST /admin/catalog/upload — bulk Excel/CSV. */
  uploadCatalog: async (file: File): Promise<CatalogUploadResult> => {
    const form = new FormData();
    form.append('file', file);
    const { data } = await serverApi.post('/admin/catalog/upload', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return normalizeUploadResult(data);
  },
};