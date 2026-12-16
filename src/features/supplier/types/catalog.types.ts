// src/features/supplier/types/catalog.types.ts
//
// Supplier catalog items (GET /supplier/catalog, plus create/update/delete
// under /supplier/catalog/item). Distinct from inventory: a catalog item is the
// product definition; inventory is stock against it.
//
// Decimal columns (listPrice) serialise to JSON strings.

export interface CatalogItem {
  id: string;
  supplierId?: string;
  partNumber: string;
  partName: string | null;
  supplierSku: string | null;
  /** Decimal → string */
  listPrice: string | number;
  currency: string | null;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

/** POST /supplier/catalog/item — matches CreateSupplierCatalogDto. */
export interface CreateCatalogInput {
  partNumber: string;
  partName?: string;
  supplierSku?: string;
  listPrice: number;
  currency?: string;
  isActive?: boolean;
}

/** PATCH /supplier/catalog/item/:id — all fields optional. */
export type UpdateCatalogInput = Partial<CreateCatalogInput>;