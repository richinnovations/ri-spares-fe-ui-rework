// Garage domain types — mirror partlogiq-server's UserVehicle row exactly.
// No index signatures: the garage is a first-class business asset and its
// shape is load-bearing (search vc handoff, PDP fitment, future offers).

export type VehicleVerificationStatus =
  | 'VIN_VERIFIED'
  | 'CATALOG_MATCHED'
  | 'MISMATCH'
  | 'UNVERIFIED'
  | 'PENDING';

export type GarageFuelType = 'PETROL' | 'DIESEL' | 'ELECTRIC' | 'HYBRID' | 'CNG';

export type GarageEntryMethod = 'VIN' | 'RESOLVER' | 'MANUAL';

export interface GarageVehicle {
  id: string;
  makerName: string;
  modelSeriesName: string;
  variantDisplay: string | null;
  year: number;
  vinNumber: string | null;
  fuelType: GarageFuelType | null;
  ktypeId: number | null;
  linkageTargetId: number | null;
  linkageTargetType: string | null;
  imageUrl: string | null;
  verificationStatus: VehicleVerificationStatus;
  verifiedAt: string | null;
  createdAt: string;
}

export interface CreateVehiclePayload {
  makerName: string;
  modelSeriesName: string;
  variantDisplay?: string;
  year: number;
  vinNumber?: string;
  fuelType?: GarageFuelType;
  ktypeId?: number;
  linkageTargetId?: number;
  linkageTargetType?: string;
  imageUrl?: string;
  entryMethod: GarageEntryMethod;
}

export interface UpdateVehiclePayload {
  vinNumber?: string;
  fuelType?: GarageFuelType;
}
