/**
 * Admin KYC Service
 *
 * Service layer for all KYC-related API operations.
 * Normalizes backend payloads into the shapes the UI expects.
 */

import axios from 'axios';
import mainApi from '@/lib/api/mainApi';
import type {
  KycRecord,
  KycStatus,
  KycApproveBody,
  KycRejectBody,
  KycResubmitRequestBody,
  KycListItem,
  KycDocument,
  KycDocumentType,
  PaginatedKyc,
} from '../types/admin.types';

const api = mainApi;

export interface KycListFilters {
  status?: KycStatus;
  search?: string;
  page?: number;
  limit?: number;
  from?: string;
  to?: string;
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function extractMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    return (error.response?.data as { message?: string })?.message ?? fallback;
  }
  return fallback;
}

function getHttpStatus(error: unknown): number | undefined {
  if (axios.isAxiosError(error)) return error.response?.status;
  return undefined;
}

const VALID_STATUSES: KycStatus[] = [
  'NOT_SUBMITTED',
  'PENDING_REVIEW',
  'APPROVED',
  'REJECTED',
  'RESUBMIT_REQUIRED',
];

function normalizeStatus(raw: string | null | undefined): KycStatus {
  const upper = String(raw ?? '').toUpperCase();
  return VALID_STATUSES.includes(upper as KycStatus)
    ? (upper as KycStatus)
    : 'PENDING_REVIEW';
}

// ── Raw shapes (what the backend sends) ──────────────────────────────────────

interface RawListItem {
  kycId: string;
  supplierId: string;
  businessName?: string | null;
  supplierCode?: string | null;
  email?: string | null;
  status: string;
  submittedAt?: string | null;
  documentCount?: number | null;
}

interface RawListResponse {
  total?: number;
  page?: number;
  limit?: number;
  data?: RawListItem[];
}

interface RawKycDocument {
  id: string;
  kycId: string;
  documentType: string;
  fileName: string;
  fileUrl?: string | null;
  viewUrl?: string | null;
  fileSize?: number | null;
  mimeType?: string | null;
  isVerified?: boolean | null;
  expiresAt?: string | null;
  flaggedReason?: string | null;
  createdAt: string;
}

interface RawKycRecord {
  id: string;
  supplierId: string;
  status: string;
  submittedAt?: string | null;
  reviewedAt?: string | null;
  reviewedBy?: string | null;
  rejectionReason?: string | null;
  expiresAt?: string | null;
  createdAt: string;
  updatedAt: string;
  documents?: RawKycDocument[] | null;
  supplier?: {
    businessName?: string | null;
    supplierCode?: string | null;
    email?: string | null;
    phone?: string | null;
    status?: string | null;
    commissionRate?: string | number | null;
    createdAt?: string | null;
  } | null;
}

// ── Normalizers ──────────────────────────────────────────────────────────────

function normalizeListItem(raw: RawListItem): KycListItem {
  return {
    id: raw.kycId,
    kycId: raw.kycId,
    supplierId: raw.supplierId,
    businessName: raw.businessName ?? 'Unnamed Supplier',
    supplierCode: raw.supplierCode ?? '',
    email: raw.email ?? '',
    status: normalizeStatus(raw.status),
    submittedAt: raw.submittedAt ?? undefined,
    documentCount: raw.documentCount ?? 0,
  };
}

function normalizeListResponse(raw: RawListResponse): PaginatedKyc {
  return {
    items: (raw.data ?? []).map(normalizeListItem),
    total: raw.total ?? 0,
    page: raw.page ?? 1,
    limit: raw.limit ?? 20,
  };
}

function normalizeDocument(raw: RawKycDocument): KycDocument {
  return {
    id: raw.id,
    documentType: raw.documentType as KycDocumentType,
    fileName: raw.fileName,
    fileUrl: raw.fileUrl ?? undefined,
    viewUrl: raw.viewUrl ?? undefined,
    fileSize: raw.fileSize ?? undefined,
    mimeType: raw.mimeType ?? undefined,
    isVerified: raw.isVerified ?? false,
    expiresAt: raw.expiresAt ?? undefined,
    flaggedReason: raw.flaggedReason ?? undefined,
    createdAt: raw.createdAt,
  };
}

function normalizeRecord(raw: RawKycRecord): KycRecord {
  const s = raw.supplier ?? {};
  return {
    id: raw.id,
    supplierId: raw.supplierId,
    status: normalizeStatus(raw.status),
    submittedAt: raw.submittedAt ?? undefined,
    reviewedAt: raw.reviewedAt ?? undefined,
    reviewedBy: raw.reviewedBy ?? undefined,
    rejectionReason: raw.rejectionReason ?? undefined,
    expiresAt: raw.expiresAt ?? undefined,
    documents: (raw.documents ?? []).map(normalizeDocument),
    supplier: {
      businessName: s.businessName ?? 'Unnamed Supplier',
      supplierCode: s.supplierCode ?? '',
      email: s.email ?? '',
      phone: s.phone ?? undefined,
      status: s.status ?? 'PENDING',
      commissionRate: s.commissionRate ?? undefined,
      createdAt: s.createdAt ?? undefined,
    },
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
  };
}

// ── API ──────────────────────────────────────────────────────────────────────

export const adminKycService = {
  async listKyc(filters: KycListFilters = {}): Promise<PaginatedKyc> {
    try {
      const response = await api.get('/admin/kyc', { params: filters });
      return normalizeListResponse(response.data.data);
    } catch (error: unknown) {
      console.error('[KYC Service] List failed:', error);
      throw new Error(extractMessage(error, 'Failed to load KYC applications'));
    }
  },

  async getKycRecord(supplierId: string): Promise<KycRecord> {
    try {
      const response = await api.get(`/admin/kyc/${supplierId}`);
      return normalizeRecord(response.data.data);
    } catch (error: unknown) {
      console.error('[KYC Service] Get record failed:', error);
      if (getHttpStatus(error) === 404) throw new Error('KYC record not found');
      throw new Error(extractMessage(error, 'Failed to load KYC record'));
    }
  },

  async approveKyc(supplierId: string, body: KycApproveBody): Promise<KycRecord> {
    try {
      const response = await api.patch(`/admin/kyc/${supplierId}/approve`, body);
      return normalizeRecord(response.data.data);
    } catch (error: unknown) {
      console.error('[KYC Service] Approve failed:', error);
      if (getHttpStatus(error) === 409) throw new Error('This application has already been reviewed by another admin');
      throw new Error(extractMessage(error, 'Failed to approve KYC application'));
    }
  },

  async rejectKyc(supplierId: string, body: KycRejectBody): Promise<KycRecord> {
    try {
      const response = await api.patch(`/admin/kyc/${supplierId}/reject`, body);
      return normalizeRecord(response.data.data);
    } catch (error: unknown) {
      console.error('[KYC Service] Reject failed:', error);
      if (getHttpStatus(error) === 409) throw new Error('This application has already been reviewed by another admin');
      throw new Error(extractMessage(error, 'Failed to reject KYC application'));
    }
  },

  async requestResubmit(supplierId: string, body: KycResubmitRequestBody): Promise<KycRecord> {
    try {
      const response = await api.patch(`/admin/kyc/${supplierId}/request-resubmit`, body);
      return normalizeRecord(response.data.data);
    } catch (error: unknown) {
      console.error('[KYC Service] Request resubmit failed:', error);
      if (getHttpStatus(error) === 400) throw new Error('Invalid document IDs or missing reasons');
      if (getHttpStatus(error) === 409) throw new Error('This application has already been reviewed by another admin');
      throw new Error(extractMessage(error, 'Failed to request resubmission'));
    }
  },
};