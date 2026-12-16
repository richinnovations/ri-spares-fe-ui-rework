/**
 * Admin Portal Component Props
 * 
 * Prop type definitions for all admin components.
 */

import type { ReactNode } from 'react';
import type {
  AdminRole,
  KycDocument,
  KycStatus,
  CatalogItem,
  InventoryItem,
  AdminUser,
  SupplierProfile,
} from './admin.types';

// ─── Layout Props ───────────────────────────────────────────────────────────

export interface AdminLayoutProps {
  children: ReactNode;
}

export interface AdminSidebarProps {
  collapsed: boolean;
  isSuperAdmin: boolean;
}

export interface AdminHeaderProps {
  onToggleSidebar: () => void;
  sidebarCollapsed: boolean;
  userName: string;
  userRole?: AdminRole;
}

// ─── KYC Component Props ────────────────────────────────────────────────────

export interface KycQueueProps {
  // No props - uses hook internally
}

export interface KycDocumentViewerProps {
  documents: KycDocument[];
  selectedDocuments?: string[];
  onToggleDocument?: (documentId: string) => void;
  showCheckboxes?: boolean;
}

export interface KycActionPanelProps {
  supplierId: string;
  businessName: string;
  email: string;
  phone?: string;
  status: KycStatus;
  taxId?: string;
  businessType?: string;
  submittedAt?: string;
  documents: KycDocument[];
  onApprove: () => void;
  onReject: () => void;
  onRequestResubmit: () => void;
  loading: boolean;
}

export interface KycApproveModalProps {
  opened: boolean;
  onClose: () => void;
  onConfirm: (data: { note?: string; expiresAt?: string }) => void;
  loading: boolean;
  businessName: string;
}

export interface KycRejectModalProps {
  opened: boolean;
  onClose: () => void;
  onConfirm: (data: { reason: string; allowResubmit: boolean }) => void;
  loading: boolean;
  businessName: string;
}

export interface KycResubmitModalProps {
  opened: boolean;
  onClose: () => void;
  onConfirm: (data: { flaggedDocuments: Array<{ documentId: string; reason: string }>; note?: string }) => void;
  loading: boolean;
  documents: KycDocument[];
}

// ─── Catalog Component Props ────────────────────────────────────────────────

export interface CatalogTableProps {
  // No props - uses hook internally
}

export interface CatalogItemDrawerProps {
  opened: boolean;
  onClose: () => void;
  item?: CatalogItem;
  onSave: (data: any) => void;
  loading: boolean;
}

export interface CatalogBulkUploadProps {
  opened: boolean;
  onClose: () => void;
  onUploadComplete: () => void;
}

// ─── Inventory Component Props ──────────────────────────────────────────────

export interface InventoryTableProps {
  // No props - uses hook internally
}

export interface InventoryItemDrawerProps {
  opened: boolean;
  onClose: () => void;
  item?: InventoryItem;
  onSave: (data: any) => void;
  loading: boolean;
  catalogItems: CatalogItem[];
}

export interface InventoryBulkUploadProps {
  opened: boolean;
  onClose: () => void;
  onUploadComplete: () => void;
}

// ─── Dashboard Component Props ──────────────────────────────────────────────

export interface AnalyticsDashboardProps {
  // No props - uses hook internally
}

export interface KpiCardsProps {
  totalUsers?: number;
  activeSuppliers?: number;
  totalOrders?: number;
  totalRevenue?: number;
  loading: boolean;
}

export interface RevenueChartProps {
  data: Array<{
    month: string;
    grossRevenue: number;
    netPayout: number;
    commission: number;
  }>;
  loading: boolean;
  onDateRangeChange: (from: string, to: string) => void;
}

export interface OrderFunnelChartProps {
  data: Array<{
    orderStatus: string;
    paymentStatus: string;
    orders: number;
    totalValue: number;
  }>;
  loading: boolean;
}

export interface SupplierScorecardProps {
  data: Array<{
    supplierId: string;
    businessName: string | null;
    status: string;
    rating: number;
    commissionRate: number;
    totalOrders: number;
    grossRevenue: number;
    avgOrderValue: number;
  }>;
  loading: boolean;
}

// ─── Supplier Management Props ──────────────────────────────────────────────

export interface SupplierManagementProps {
  // No props - uses hook internally
}

export interface SupplierDetailsDrawerProps {
  opened: boolean;
  onClose: () => void;
  supplier: SupplierProfile | null;
  loading: boolean;
}

// ─── Admin User Management Props ────────────────────────────────────────────

export interface AdminUserTableProps {
  // No props - uses hook internally
}

export interface InviteAdminModalProps {
  opened: boolean;
  onClose: () => void;
  onInvite: (data: { email: string; fullName: string; phone?: string }) => void;
  loading: boolean;
}

export interface AuditLogTableProps {
  logs: Array<{
    id: string;
    adminId: string;
    action: string;
    targetId?: string;
    ipAddress?: string;
    createdAt: string;
  }>;
  loading: boolean;
}
