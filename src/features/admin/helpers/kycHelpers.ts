/**
 * KYC Helper Functions
 * 
 * Utility functions for KYC status formatting, validation, and display.
 */

import type { KycStatus, KycDocumentType, BusinessType } from '../types/admin.types';

/**
 * Format KYC status for display
 */
export function formatKycStatus(status: KycStatus): string {
  const labels: Record<KycStatus, string> = {
    NOT_SUBMITTED: 'Not Submitted',
    PENDING_REVIEW: 'Pending Review',
    APPROVED: 'Approved',
    REJECTED: 'Rejected',
    RESUBMIT_REQUIRED: 'Resubmit Required',
  };
  return labels[status];
}

/**
 * Get color for KYC status badge
 */
export function getKycStatusColor(status: KycStatus): string {
  const colors: Record<KycStatus, string> = {
    NOT_SUBMITTED: 'gray',
    PENDING_REVIEW: 'yellow',
    APPROVED: 'green',
    REJECTED: 'red',
    RESUBMIT_REQUIRED: 'orange',
  };
  return colors[status];
}

/**
 * Format document type for display
 */
export function formatDocumentType(type: KycDocumentType): string {
  const labels: Record<KycDocumentType, string> = {
    BUSINESS_REGISTRATION: 'Business Registration',
    TAX_CERTIFICATE: 'Tax Certificate',
    OWNER_ID: 'Owner ID',
    ADDRESS_PROOF: 'Address Proof',
    TRADE_LICENSE: 'Trade License',
    BANK_STATEMENT: 'Bank Statement',
  };
  return labels[type];
}

/**
 * Format business type for display
 */
export function formatBusinessType(type: BusinessType): string {
  const labels: Record<BusinessType, string> = {
    SOLE_TRADER: 'Sole Trader',
    PARTNERSHIP: 'Partnership',
    PRIVATE_LIMITED: 'Private Limited',
    PUBLIC_LIMITED: 'Public Limited',
  };
  return labels[type];
}

/**
 * Check if document is a PDF
 */
export function isPdfDocument(mimeType?: string): boolean {
  if (!mimeType) return false;
  return mimeType.toLowerCase().includes('pdf');
}

/**
 * Check if document is an image
 */
export function isImageDocument(mimeType?: string): boolean {
  if (!mimeType) return false;
  const imageMimes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
  return imageMimes.some(mime => mimeType.toLowerCase().includes(mime));
}

/**
 * Format file size for display
 */
export function formatFileSize(bytes?: number): string {
  if (!bytes || bytes === 0) return '0 B';
  
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

/**
 * Get Cloudinary document URL
 * @param publicId - Cloudinary public ID
 * @param cloudName - Cloudinary cloud name (from env)
 */
export function getDocumentUrl(publicId: string, cloudName?: string): string {
  const cloud = cloudName || process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || 'demo';
  return `https://res.cloudinary.com/${cloud}/image/upload/${publicId}`;
}

/**
 * Validate KYC approval data
 */
export function validateKycApproval(data: { note?: string; expiresAt?: string }): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  // Note is optional but if provided, should not be too long
  if (data.note && data.note.length > 1000) {
    errors.push('Note must be 1000 characters or less');
  }

  // Expiry date must be in the future if provided
  if (data.expiresAt) {
    const expiryDate = new Date(data.expiresAt);
    const now = new Date();
    
    if (isNaN(expiryDate.getTime())) {
      errors.push('Invalid expiry date format');
    } else if (expiryDate <= now) {
      errors.push('Expiry date must be in the future');
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Validate KYC rejection data
 */
export function validateKycRejection(data: { reason: string; allowResubmit?: boolean }): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  // Reason is required
  if (!data.reason || data.reason.trim().length === 0) {
    errors.push('Rejection reason is required');
  } else if (data.reason.length < 10) {
    errors.push('Rejection reason must be at least 10 characters');
  } else if (data.reason.length > 1000) {
    errors.push('Rejection reason must be 1000 characters or less');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Validate KYC resubmit request data
 */
export function validateKycResubmit(data: {
  flaggedDocuments: Array<{ documentId: string; reason: string }>;
  note?: string;
}): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  // At least one document must be flagged
  if (!data.flaggedDocuments || data.flaggedDocuments.length === 0) {
    errors.push('At least one document must be flagged for resubmission');
  }

  // Each flagged document must have a reason
  data.flaggedDocuments.forEach((doc, index) => {
    if (!doc.reason || doc.reason.trim().length === 0) {
      errors.push(`Document ${index + 1} must have a reason for flagging`);
    } else if (doc.reason.length < 5) {
      errors.push(`Document ${index + 1} reason must be at least 5 characters`);
    } else if (doc.reason.length > 500) {
      errors.push(`Document ${index + 1} reason must be 500 characters or less`);
    }
  });

  // Note is optional but if provided, should not be too long
  if (data.note && data.note.length > 1000) {
    errors.push('Note must be 1000 characters or less');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Check if KYC status allows review actions
 */
export function canReviewKyc(status: KycStatus): boolean {
  return status === 'PENDING_REVIEW' || status === 'RESUBMIT_REQUIRED';
}

/**
 * Get required document types for KYC
 */
export function getRequiredDocumentTypes(): KycDocumentType[] {
  return [
    'BUSINESS_REGISTRATION',
    'TAX_CERTIFICATE',
    'OWNER_ID',
    'ADDRESS_PROOF',
  ];
}

/**
 * Check if all required documents are submitted
 */
export function hasAllRequiredDocuments(
  documents: Array<{ documentType: KycDocumentType }>
): boolean {
  const required = getRequiredDocumentTypes();
  const submitted = documents.map(d => d.documentType);
  
  return required.every(type => submitted.includes(type));
}

/**
 * Get missing required documents
 */
export function getMissingDocuments(
  documents: Array<{ documentType: KycDocumentType }>
): KycDocumentType[] {
  const required = getRequiredDocumentTypes();
  const submitted = documents.map(d => d.documentType);
  
  return required.filter(type => !submitted.includes(type));
}

/**
 * Format date for display
 */
export function formatKycDate(dateString?: string): string {
  if (!dateString) return '-';
  
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return '-';
  }
}

/**
 * Format date with time for display
 */
export function formatKycDateTime(dateString?: string): string {
  if (!dateString) return '-';
  
  try {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '-';
  }
}

/**
 * Calculate days until KYC expiry
 */
export function getDaysUntilExpiry(expiresAt?: string): number | null {
  if (!expiresAt) return null;
  
  try {
    const expiry = new Date(expiresAt);
    const now = new Date();
    const diffTime = expiry.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return diffDays;
  } catch {
    return null;
  }
}

/**
 * Check if KYC is expired
 */
export function isKycExpired(expiresAt?: string): boolean {
  if (!expiresAt) return false;
  
  const daysUntilExpiry = getDaysUntilExpiry(expiresAt);
  return daysUntilExpiry !== null && daysUntilExpiry < 0;
}

/**
 * Check if KYC is expiring soon (within 30 days)
 */
export function isKycExpiringSoon(expiresAt?: string): boolean {
  if (!expiresAt) return false;
  
  const daysUntilExpiry = getDaysUntilExpiry(expiresAt);
  return daysUntilExpiry !== null && daysUntilExpiry > 0 && daysUntilExpiry <= 30;
}
