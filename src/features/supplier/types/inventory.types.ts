// src/features/supplier/types/inventory.types.ts
//
// "Products" in the supplier UI = SupplierInventory rows (uploaded stock),
// each attached to one SupplierCatalogItem.
//
// NOTE: Prisma Decimal columns (listPrice, overridePrice) serialise to JSON
// strings. Typed as string | number to tolerate either; convert with Number().

// Mirror the Prisma `Condition` enum. ADJUST to match your schema exactly.
export const CONDITIONS = ['NEW', 'USED', 'REFURBISHED'] as const;
export type Condition = (typeof CONDITIONS)[number];

export interface CatalogItemRef {
  id: string;
  partNumber: string;
  partName: string | null;
  /** Decimal → string */
  listPrice: string | number | null;
}

export interface InventoryItem {
  id: string;
  /** Optimistic-lock version — sent back on update. */
  version: number;
  quantityOnHand: number;
  quantityReserved: number;
  warehouseLocation: string | null;
  condition: Condition | string;
  /** Decimal → string */
  overridePrice: string | number | null;
  catalogItemId?: string;
  catalogItem: CatalogItemRef | null;
}

/** Pagination envelope — ADJUST field names to match getInventory(). */
export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}

// ── Form payloads ────────────────────────────────────────────────────────────

/** POST /supplier/upload/inventory/item */
export interface CreateInventoryInput {
  catalogItemId: string;
  quantityOnHand: number;
  quantityReserved: number;
  warehouseLocation?: string;
  condition: Condition;
  overridePrice?: number;
}

/** PATCH /supplier/upload/inventory/:id — catalogItemId is NOT editable. */
export interface UpdateInventoryInput {
  quantityOnHand: number;
  quantityReserved: number;
  warehouseLocation?: string;
  condition: Condition;
  overridePrice?: number;
}

/** A catalog item available to attach inventory to (dropdown source). */
export interface CatalogItemOption {
  id: string;
  partNumber: string;
  partName: string | null;
  listPrice: string | number | null;
}