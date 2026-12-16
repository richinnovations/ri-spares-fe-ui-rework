// src/features/supplier/types/profile.types.ts
//
// GET /supplier/profile  → { message, ...supplier }
// PUT /supplier/profile  → { message, ...supplier }
// (both then wrapped again by the global { success, message, data } interceptor)
//
// Only `businessName` and `phone` are actually persisted by
// SuppliersService.updateProfile() — everything else here is read-only.
//
// Fields beyond id/email/businessName are optional because the exact `select`
// in SupplierProfileRepository.getProfile() isn't pinned down. Widen as needed.

export interface SupplierProfile {
  id: string;
  email: string | null;
  phone: string | null;
  businessName: string | null;
  supplierCode?: string | null;
  status?: string;
  /** Decimal → string or number depending on the select */
  rating?: number | string | null;
  commissionRate?: number | string | null;
  isAdminInventory?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

/** The only fields PUT /supplier/profile writes. */
export interface ProfileInput {
  businessName: string;
  phone: string;
}

export const toProfileInput = (profile: SupplierProfile): ProfileInput => ({
  businessName: profile.businessName ?? '',
  phone: profile.phone ?? '',
});