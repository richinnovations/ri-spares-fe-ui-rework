// src/features/supplier/types/warehouse.types.ts
//
// A "warehouse" is a supplier address (GET/POST/PATCH/DELETE /supplier/addresses).
//
// Response shapes are inconsistent across these endpoints:
//   getAddresses  → { message, data: Warehouse[] }
//   createAddress → { message, ...warehouse }
//   updateAddress → { message, ...warehouse }
//   deleteAddress → { message }
//   setPrimary    → { message }

export interface Warehouse {
  id: string;
  supplierId: string;
  warehouseName: string | null;
  addressLine1: string;
  city: string;
  state: string;
  postalCode: string;
  phone: string | null;
  isPrimary: boolean;
  createdAt?: string;
  updatedAt?: string;
}

/** Payload for create and update — matches SupplierAddressDto. */
export interface WarehouseInput {
  warehouseName: string;
  addressLine1: string;
  city: string;
  state: string;
  postalCode: string;
  phone: string;
  isPrimary: boolean;
}

export const EMPTY_WAREHOUSE_INPUT: WarehouseInput = {
  warehouseName: '',
  addressLine1: '',
  city: '',
  state: '',
  postalCode: '',
  phone: '',
  isPrimary: false,
};
