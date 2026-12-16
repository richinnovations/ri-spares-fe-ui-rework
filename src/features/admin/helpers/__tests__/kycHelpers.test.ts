/**
 * Unit Tests for KYC Helper Functions
 */

import {
  formatKycStatus,
  getKycStatusColor,
  formatDocumentType,
  formatBusinessType,
  formatDate,
  formatFileSize,
  validateApproveForm,
  validateRejectForm,
  validateResubmitForm,
  canReviewKyc,
  isKycExpired,
  getRequiredDocuments,
  isPdfDocument,
  isImageDocument,
  getCloudinaryUrl,
} from '../kycHelpers';
import type { KycStatus, DocumentType, BusinessType } from '../../types/admin.types';

describe('kycHelpers', () => {
  describe('formatKycStatus', () => {
    it('should format PENDING_REVIEW status', () => {
      expect(formatKycStatus('PENDING_REVIEW')).toBe('Pending Review');
    });

    it('should format APPROVED status', () => {
      expect(formatKycStatus('APPROVED')).toBe('Approved');
    });

    it('should format REJECTED status', () => {
      expect(formatKycStatus('REJECTED')).toBe('Rejected');
    });

    it('should format RESUBMIT_REQUIRED status', () => {
      expect(formatKycStatus('RESUBMIT_REQUIRED')).toBe('Resubmit Required');
    });
  });

  describe('getKycStatusColor', () => {
    it('should return yellow for PENDING_REVIEW', () => {
      expect(getKycStatusColor('PENDING_REVIEW')).toBe('yellow');
    });

    it('should return green for APPROVED', () => {
      expect(getKycStatusColor('APPROVED')).toBe('green');
    });

    it('should return red for REJECTED', () => {
      expect(getKycStatusColor('REJECTED')).toBe('red');
    });

    it('should return orange for RESUBMIT_REQUIRED', () => {
      expect(getKycStatusColor('RESUBMIT_REQUIRED')).toBe('orange');
    });
  });

  describe('formatDocumentType', () => {
    it('should format BUSINESS_LICENSE', () => {
      expect(formatDocumentType('BUSINESS_LICENSE')).toBe('Business License');
    });

    it('should format TAX_ID', () => {
      expect(formatDocumentType('TAX_ID')).toBe('Tax ID');
    });

    it('should format BANK_STATEMENT', () => {
      expect(formatDocumentType('BANK_STATEMENT')).toBe('Bank Statement');
    });

    it('should format PROOF_OF_ADDRESS', () => {
      expect(formatDocumentType('PROOF_OF_ADDRESS')).toBe('Proof of Address');
    });

    it('should format IDENTITY_DOCUMENT', () => {
      expect(formatDocumentType('IDENTITY_DOCUMENT')).toBe('Identity Document');
    });

    it('should format OTHER', () => {
      expect(formatDocumentType('OTHER')).toBe('Other');
    });
  });

  describe('formatBusinessType', () => {
    it('should format SOLE_PROPRIETORSHIP', () => {
      expect(formatBusinessType('SOLE_PROPRIETORSHIP')).toBe('Sole Proprietorship');
    });

    it('should format PARTNERSHIP', () => {
      expect(formatBusinessType('PARTNERSHIP')).toBe('Partnership');
    });

    it('should format LLC', () => {
      expect(formatBusinessType('LLC')).toBe('LLC');
    });

    it('should format CORPORATION', () => {
      expect(formatBusinessType('CORPORATION')).toBe('Corporation');
    });
  });

  describe('formatDate', () => {
    it('should format date string', () => {
      const result = formatDate('2026-04-11T10:30:00Z');
      expect(result).toMatch(/Apr 11, 2026/);
    });

    it('should handle invalid date', () => {
      expect(formatDate('invalid')).toBe('Invalid Date');
    });
  });

  describe('formatFileSize', () => {
    it('should format bytes', () => {
      expect(formatFileSize(500)).toBe('500 B');
    });

    it('should format kilobytes', () => {
      expect(formatFileSize(1024)).toBe('1.00 KB');
      expect(formatFileSize(2048)).toBe('2.00 KB');
    });

    it('should format megabytes', () => {
      expect(formatFileSize(1048576)).toBe('1.00 MB');
      expect(formatFileSize(5242880)).toBe('5.00 MB');
    });

    it('should format gigabytes', () => {
      expect(formatFileSize(1073741824)).toBe('1.00 GB');
    });

    it('should handle zero', () => {
      expect(formatFileSize(0)).toBe('0 B');
    });
  });

  describe('validateApproveForm', () => {
    it('should validate empty form', () => {
      const result = validateApproveForm({});
      expect(result.isValid).toBe(true);
      expect(result.errors).toEqual({});
    });

    it('should validate form with note', () => {
      const result = validateApproveForm({
        internalNote: 'All documents verified',
      });
      expect(result.isValid).toBe(true);
    });

    it('should reject note exceeding 500 characters', () => {
      const longNote = 'a'.repeat(501);
      const result = validateApproveForm({ internalNote: longNote });
      expect(result.isValid).toBe(false);
      expect(result.errors.internalNote).toBe('Note must not exceed 500 characters');
    });

    it('should validate form with expiry date', () => {
      const futureDate = new Date();
      futureDate.setFullYear(futureDate.getFullYear() + 1);
      const result = validateApproveForm({
        expiryDate: futureDate.toISOString().split('T')[0],
      });
      expect(result.isValid).toBe(true);
    });

    it('should reject past expiry date', () => {
      const pastDate = '2020-01-01';
      const result = validateApproveForm({ expiryDate: pastDate });
      expect(result.isValid).toBe(false);
      expect(result.errors.expiryDate).toBe('Expiry date must be in the future');
    });
  });

  describe('validateRejectForm', () => {
    it('should reject empty reason', () => {
      const result = validateRejectForm({ rejectionReason: '' });
      expect(result.isValid).toBe(false);
      expect(result.errors.rejectionReason).toBe('Rejection reason is required');
    });

    it('should reject reason less than 10 characters', () => {
      const result = validateRejectForm({ rejectionReason: 'Too short' });
      expect(result.isValid).toBe(false);
      expect(result.errors.rejectionReason).toBe('Reason must be at least 10 characters');
    });

    it('should reject reason exceeding 1000 characters', () => {
      const longReason = 'a'.repeat(1001);
      const result = validateRejectForm({ rejectionReason: longReason });
      expect(result.isValid).toBe(false);
      expect(result.errors.rejectionReason).toBe('Reason must not exceed 1000 characters');
    });

    it('should validate valid reason', () => {
      const result = validateRejectForm({
        rejectionReason: 'Documents are not clear enough for verification',
      });
      expect(result.isValid).toBe(true);
      expect(result.errors).toEqual({});
    });
  });

  describe('validateResubmitForm', () => {
    it('should reject empty flagged documents', () => {
      const result = validateResubmitForm({ flaggedDocuments: [] });
      expect(result.isValid).toBe(false);
      expect(result.errors.flaggedDocuments).toBe('At least one document must be flagged');
    });

    it('should reject documents without reasons', () => {
      const result = validateResubmitForm({
        flaggedDocuments: [
          { documentId: 'doc-1', reason: '' },
        ],
      });
      expect(result.isValid).toBe(false);
      expect(result.errors['flaggedDocuments.0']).toBe('Reason is required for each flagged document');
    });

    it('should reject reasons less than 5 characters', () => {
      const result = validateResubmitForm({
        flaggedDocuments: [
          { documentId: 'doc-1', reason: 'Bad' },
        ],
      });
      expect(result.isValid).toBe(false);
      expect(result.errors['flaggedDocuments.0']).toBe('Reason must be at least 5 characters');
    });

    it('should validate valid flagged documents', () => {
      const result = validateResubmitForm({
        flaggedDocuments: [
          { documentId: 'doc-1', reason: 'Image is blurry' },
          { documentId: 'doc-2', reason: 'Document has expired' },
        ],
      });
      expect(result.isValid).toBe(true);
      expect(result.errors).toEqual({});
    });

    it('should validate with additional note', () => {
      const result = validateResubmitForm({
        flaggedDocuments: [
          { documentId: 'doc-1', reason: 'Image is blurry' },
        ],
        additionalNote: 'Please provide clear scans',
      });
      expect(result.isValid).toBe(true);
    });
  });

  describe('canReviewKyc', () => {
    it('should allow review for PENDING_REVIEW', () => {
      expect(canReviewKyc('PENDING_REVIEW')).toBe(true);
    });

    it('should not allow review for APPROVED', () => {
      expect(canReviewKyc('APPROVED')).toBe(false);
    });

    it('should not allow review for REJECTED', () => {
      expect(canReviewKyc('REJECTED')).toBe(false);
    });

    it('should allow review for RESUBMIT_REQUIRED', () => {
      expect(canReviewKyc('RESUBMIT_REQUIRED')).toBe(true);
    });
  });

  describe('isKycExpired', () => {
    it('should return false if no expiry date', () => {
      expect(isKycExpired(undefined)).toBe(false);
    });

    it('should return false for future date', () => {
      const futureDate = new Date();
      futureDate.setFullYear(futureDate.getFullYear() + 1);
      expect(isKycExpired(futureDate.toISOString())).toBe(false);
    });

    it('should return true for past date', () => {
      const pastDate = '2020-01-01T00:00:00Z';
      expect(isKycExpired(pastDate)).toBe(true);
    });
  });

  describe('getRequiredDocuments', () => {
    it('should return required documents for SOLE_PROPRIETORSHIP', () => {
      const docs = getRequiredDocuments('SOLE_PROPRIETORSHIP');
      expect(docs).toContain('BUSINESS_LICENSE');
      expect(docs).toContain('TAX_ID');
      expect(docs).toContain('IDENTITY_DOCUMENT');
    });

    it('should return required documents for LLC', () => {
      const docs = getRequiredDocuments('LLC');
      expect(docs).toContain('BUSINESS_LICENSE');
      expect(docs).toContain('TAX_ID');
    });

    it('should return required documents for CORPORATION', () => {
      const docs = getRequiredDocuments('CORPORATION');
      expect(docs).toContain('BUSINESS_LICENSE');
      expect(docs).toContain('TAX_ID');
    });
  });

  describe('isPdfDocument', () => {
    it('should return true for PDF files', () => {
      expect(isPdfDocument('document.pdf')).toBe(true);
      expect(isPdfDocument('file.PDF')).toBe(true);
    });

    it('should return false for non-PDF files', () => {
      expect(isPdfDocument('image.jpg')).toBe(false);
      expect(isPdfDocument('document.docx')).toBe(false);
    });
  });

  describe('isImageDocument', () => {
    it('should return true for image files', () => {
      expect(isImageDocument('photo.jpg')).toBe(true);
      expect(isImageDocument('image.jpeg')).toBe(true);
      expect(isImageDocument('picture.png')).toBe(true);
      expect(isImageDocument('graphic.gif')).toBe(true);
    });

    it('should return false for non-image files', () => {
      expect(isImageDocument('document.pdf')).toBe(false);
      expect(isImageDocument('file.docx')).toBe(false);
    });
  });

  describe('getCloudinaryUrl', () => {
    const originalEnv = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;

    beforeEach(() => {
      process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME = 'test-cloud';
    });

    afterEach(() => {
      process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME = originalEnv;
    });

    it('should generate Cloudinary URL', () => {
      const url = getCloudinaryUrl('path/to/document.pdf');
      expect(url).toContain('test-cloud');
      expect(url).toContain('path/to/document.pdf');
    });

    it('should handle missing cloud name', () => {
      delete process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
      const url = getCloudinaryUrl('path/to/document.pdf');
      expect(url).toBe('path/to/document.pdf');
    });
  });
});
