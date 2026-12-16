/**
 * Unit Tests for Admin KYC Service
 */

import axios from 'axios';
import { adminKycService } from '../adminKycService';
import type { KycStatus } from '../../types/admin.types';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('adminKycService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('listKyc', () => {
    it('should fetch KYC list with default filters', async () => {
      const mockResponse = {
        data: {
          success: true,
          data: {
            items: [],
            total: 0,
            page: 1,
            limit: 10,
          },
        },
      };

      mockedAxios.get.mockResolvedValueOnce(mockResponse);

      const result = await adminKycService.listKyc();

      expect(mockedAxios.get).toHaveBeenCalledWith('/api/admin/kyc', {
        params: { page: 1, limit: 10 },
      });
      expect(result).toEqual(mockResponse.data.data);
    });

    it('should fetch KYC list with all filters', async () => {
      const mockResponse = {
        data: {
          success: true,
          data: {
            items: [],
            total: 0,
            page: 2,
            limit: 20,
          },
        },
      };

      mockedAxios.get.mockResolvedValueOnce(mockResponse);

      const filters = {
        status: 'PENDING_REVIEW' as KycStatus,
        search: 'test',
        page: 2,
        limit: 20,
        startDate: '2026-01-01',
        endDate: '2026-12-31',
      };

      const result = await adminKycService.listKyc(filters);

      expect(mockedAxios.get).toHaveBeenCalledWith('/api/admin/kyc', {
        params: filters,
      });
      expect(result).toEqual(mockResponse.data.data);
    });

    it('should handle network errors', async () => {
      mockedAxios.get.mockRejectedValueOnce(new Error('Network error'));

      await expect(adminKycService.listKyc()).rejects.toThrow(
        'Failed to fetch KYC applications'
      );
    });

    it('should handle API error responses', async () => {
      const errorResponse = {
        response: {
          data: {
            success: false,
            message: 'Unauthorized',
          },
        },
      };

      mockedAxios.get.mockRejectedValueOnce(errorResponse);

      await expect(adminKycService.listKyc()).rejects.toThrow('Unauthorized');
    });
  });

  describe('getKycRecord', () => {
    const supplierId = 'supplier-123';

    it('should fetch KYC record successfully', async () => {
      const mockRecord = {
        id: 'kyc-123',
        supplierId,
        status: 'PENDING_REVIEW' as KycStatus,
        documents: [],
      };

      const mockResponse = {
        data: {
          success: true,
          data: mockRecord,
        },
      };

      mockedAxios.get.mockResolvedValueOnce(mockResponse);

      const result = await adminKycService.getKycRecord(supplierId);

      expect(mockedAxios.get).toHaveBeenCalledWith(
        `/api/admin/kyc/${supplierId}`
      );
      expect(result).toEqual(mockRecord);
    });

    it('should handle 404 not found', async () => {
      const errorResponse = {
        response: {
          status: 404,
          data: {
            success: false,
            message: 'KYC record not found',
          },
        },
      };

      mockedAxios.get.mockRejectedValueOnce(errorResponse);

      await expect(adminKycService.getKycRecord(supplierId)).rejects.toThrow(
        'KYC record not found'
      );
    });
  });

  describe('approveKyc', () => {
    const supplierId = 'supplier-123';

    it('should approve KYC without optional fields', async () => {
      const mockResponse = {
        data: {
          success: true,
          message: 'KYC approved successfully',
        },
      };

      mockedAxios.patch.mockResolvedValueOnce(mockResponse);

      await adminKycService.approveKyc(supplierId, {});

      expect(mockedAxios.patch).toHaveBeenCalledWith(
        `/api/admin/kyc/${supplierId}/approve`,
        {}
      );
    });

    it('should approve KYC with note and expiry date', async () => {
      const mockResponse = {
        data: {
          success: true,
          message: 'KYC approved successfully',
        },
      };

      mockedAxios.patch.mockResolvedValueOnce(mockResponse);

      const data = {
        internalNote: 'All documents verified',
        expiryDate: '2027-04-11',
      };

      await adminKycService.approveKyc(supplierId, data);

      expect(mockedAxios.patch).toHaveBeenCalledWith(
        `/api/admin/kyc/${supplierId}/approve`,
        data
      );
    });

    it('should handle 409 conflict (already approved)', async () => {
      const errorResponse = {
        response: {
          status: 409,
          data: {
            success: false,
            message: 'KYC already approved',
          },
        },
      };

      mockedAxios.patch.mockRejectedValueOnce(errorResponse);

      await expect(adminKycService.approveKyc(supplierId, {})).rejects.toThrow(
        'KYC already approved'
      );
    });
  });

  describe('rejectKyc', () => {
    const supplierId = 'supplier-123';

    it('should reject KYC with reason', async () => {
      const mockResponse = {
        data: {
          success: true,
          message: 'KYC rejected successfully',
        },
      };

      mockedAxios.patch.mockResolvedValueOnce(mockResponse);

      const data = {
        rejectionReason: 'Invalid documents',
        allowResubmit: true,
      };

      await adminKycService.rejectKyc(supplierId, data);

      expect(mockedAxios.patch).toHaveBeenCalledWith(
        `/api/admin/kyc/${supplierId}/reject`,
        data
      );
    });

    it('should handle rejection without resubmit', async () => {
      const mockResponse = {
        data: {
          success: true,
          message: 'KYC rejected successfully',
        },
      };

      mockedAxios.patch.mockResolvedValueOnce(mockResponse);

      const data = {
        rejectionReason: 'Fraudulent documents',
        allowResubmit: false,
      };

      await adminKycService.rejectKyc(supplierId, data);

      expect(mockedAxios.patch).toHaveBeenCalledWith(
        `/api/admin/kyc/${supplierId}/reject`,
        data
      );
    });
  });

  describe('requestResubmit', () => {
    const supplierId = 'supplier-123';

    it('should request resubmit with flagged documents', async () => {
      const mockResponse = {
        data: {
          success: true,
          message: 'Resubmit requested successfully',
        },
      };

      mockedAxios.patch.mockResolvedValueOnce(mockResponse);

      const data = {
        flaggedDocuments: [
          {
            documentId: 'doc-1',
            reason: 'Blurry image',
          },
          {
            documentId: 'doc-2',
            reason: 'Expired document',
          },
        ],
        additionalNote: 'Please resubmit with clear images',
      };

      await adminKycService.requestResubmit(supplierId, data);

      expect(mockedAxios.patch).toHaveBeenCalledWith(
        `/api/admin/kyc/${supplierId}/request-resubmit`,
        data
      );
    });

    it('should handle empty flagged documents', async () => {
      const mockResponse = {
        data: {
          success: true,
          message: 'Resubmit requested successfully',
        },
      };

      mockedAxios.patch.mockResolvedValueOnce(mockResponse);

      const data = {
        flaggedDocuments: [],
      };

      await adminKycService.requestResubmit(supplierId, data);

      expect(mockedAxios.patch).toHaveBeenCalledWith(
        `/api/admin/kyc/${supplierId}/request-resubmit`,
        data
      );
    });
  });
});
