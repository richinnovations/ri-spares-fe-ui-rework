/**
 * Integration Tests for useKycReview Hook
 */

import { renderHook, waitFor, act } from '@testing-library/react';
import { useRouter } from 'next/navigation';
import { notifications } from '@mantine/notifications';
import { useKycReview } from '../useKycReview';
import { adminKycService } from '../../services/adminKycService';

jest.mock('next/navigation');
jest.mock('@mantine/notifications');
jest.mock('../../services/adminKycService');

const mockedRouter = useRouter as jest.MockedFunction<typeof useRouter>;
const mockedNotifications = notifications as jest.Mocked<typeof notifications>;
const mockedService = adminKycService as jest.Mocked<typeof adminKycService>;

describe('useKycReview', () => {
  const supplierId = 'supplier-123';
  const mockPush = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    mockedRouter.mockReturnValue({
      push: mockPush,
    } as any);
  });

  it('should fetch KYC record on mount', async () => {
    const mockRecord = {
      id: 'kyc-1',
      supplierId,
      status: 'PENDING_REVIEW' as const,
      businessName: 'Test Business',
      email: 'test@example.com',
      businessType: 'LLC' as const,
      taxId: '12-3456789',
      documents: [],
      submittedAt: '2026-04-11T10:00:00Z',
    };

    mockedService.getKycRecord.mockResolvedValueOnce(mockRecord);

    const { result } = renderHook(() => useKycReview(supplierId));

    expect(result.current.loading).toBe(true);

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.record).toEqual(mockRecord);
    expect(result.current.error).toBeNull();
    expect(mockedService.getKycRecord).toHaveBeenCalledWith(supplierId);
  });

  it('should handle fetch errors', async () => {
    mockedService.getKycRecord.mockRejectedValueOnce(new Error('Not found'));

    const { result } = renderHook(() => useKycReview(supplierId));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.error).toBe('Not found');
    expect(result.current.record).toBeNull();
  });

  it('should approve KYC successfully', async () => {
    const mockRecord = {
      id: 'kyc-1',
      supplierId,
      status: 'PENDING_REVIEW' as const,
      businessName: 'Test Business',
      email: 'test@example.com',
      businessType: 'LLC' as const,
      taxId: '12-3456789',
      documents: [],
      submittedAt: '2026-04-11T10:00:00Z',
    };

    mockedService.getKycRecord.mockResolvedValueOnce(mockRecord);
    mockedService.approveKyc.mockResolvedValueOnce();

    const { result } = renderHook(() => useKycReview(supplierId));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    await act(async () => {
      await result.current.actions.approve({
        internalNote: 'All documents verified',
      });
    });

    expect(mockedService.approveKyc).toHaveBeenCalledWith(supplierId, {
      internalNote: 'All documents verified',
    });

    expect(mockedNotifications.show).toHaveBeenCalledWith({
      title: 'Success',
      message: 'KYC approved successfully',
      color: 'green',
    });

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith('/admin/kyc');
    }, { timeout: 2000 });
  });

  it('should handle approve errors', async () => {
    const mockRecord = {
      id: 'kyc-1',
      supplierId,
      status: 'PENDING_REVIEW' as const,
      businessName: 'Test Business',
      email: 'test@example.com',
      businessType: 'LLC' as const,
      taxId: '12-3456789',
      documents: [],
      submittedAt: '2026-04-11T10:00:00Z',
    };

    mockedService.getKycRecord.mockResolvedValueOnce(mockRecord);
    mockedService.approveKyc.mockRejectedValueOnce(new Error('Already approved'));

    const { result } = renderHook(() => useKycReview(supplierId));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    await act(async () => {
      await result.current.actions.approve({});
    });

    expect(mockedNotifications.show).toHaveBeenCalledWith({
      title: 'Error',
      message: 'Already approved',
      color: 'red',
    });

    expect(mockPush).not.toHaveBeenCalled();
  });

  it('should reject KYC successfully', async () => {
    const mockRecord = {
      id: 'kyc-1',
      supplierId,
      status: 'PENDING_REVIEW' as const,
      businessName: 'Test Business',
      email: 'test@example.com',
      businessType: 'LLC' as const,
      taxId: '12-3456789',
      documents: [],
      submittedAt: '2026-04-11T10:00:00Z',
    };

    mockedService.getKycRecord.mockResolvedValueOnce(mockRecord);
    mockedService.rejectKyc.mockResolvedValueOnce();

    const { result } = renderHook(() => useKycReview(supplierId));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    await act(async () => {
      await result.current.actions.reject({
        rejectionReason: 'Invalid documents',
        allowResubmit: true,
      });
    });

    expect(mockedService.rejectKyc).toHaveBeenCalledWith(supplierId, {
      rejectionReason: 'Invalid documents',
      allowResubmit: true,
    });

    expect(mockedNotifications.show).toHaveBeenCalledWith({
      title: 'Success',
      message: 'KYC rejected successfully',
      color: 'green',
    });

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith('/admin/kyc');
    }, { timeout: 2000 });
  });

  it('should request resubmit successfully', async () => {
    const mockRecord = {
      id: 'kyc-1',
      supplierId,
      status: 'PENDING_REVIEW' as const,
      businessName: 'Test Business',
      email: 'test@example.com',
      businessType: 'LLC' as const,
      taxId: '12-3456789',
      documents: [],
      submittedAt: '2026-04-11T10:00:00Z',
    };

    mockedService.getKycRecord.mockResolvedValueOnce(mockRecord);
    mockedService.requestResubmit.mockResolvedValueOnce();

    const { result } = renderHook(() => useKycReview(supplierId));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    await act(async () => {
      await result.current.actions.requestResubmit({
        flaggedDocuments: [
          { documentId: 'doc-1', reason: 'Blurry image' },
        ],
      });
    });

    expect(mockedService.requestResubmit).toHaveBeenCalledWith(supplierId, {
      flaggedDocuments: [
        { documentId: 'doc-1', reason: 'Blurry image' },
      ],
    });

    expect(mockedNotifications.show).toHaveBeenCalledWith({
      title: 'Success',
      message: 'Resubmit requested successfully',
      color: 'green',
    });

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith('/admin/kyc');
    }, { timeout: 2000 });
  });

  it('should prevent concurrent actions', async () => {
    const mockRecord = {
      id: 'kyc-1',
      supplierId,
      status: 'PENDING_REVIEW' as const,
      businessName: 'Test Business',
      email: 'test@example.com',
      businessType: 'LLC' as const,
      taxId: '12-3456789',
      documents: [],
      submittedAt: '2026-04-11T10:00:00Z',
    };

    mockedService.getKycRecord.mockResolvedValueOnce(mockRecord);
    mockedService.approveKyc.mockImplementation(() => 
      new Promise(resolve => setTimeout(resolve, 1000))
    );

    const { result } = renderHook(() => useKycReview(supplierId));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    // Start first approve
    act(() => {
      result.current.actions.approve({});
    });

    expect(result.current.approving).toBe(true);

    // Try to approve again while first is in progress
    await act(async () => {
      await result.current.actions.approve({});
    });

    // Should only call once
    expect(mockedService.approveKyc).toHaveBeenCalledTimes(1);
  });

  it('should refetch record', async () => {
    const mockRecord = {
      id: 'kyc-1',
      supplierId,
      status: 'PENDING_REVIEW' as const,
      businessName: 'Test Business',
      email: 'test@example.com',
      businessType: 'LLC' as const,
      taxId: '12-3456789',
      documents: [],
      submittedAt: '2026-04-11T10:00:00Z',
    };

    mockedService.getKycRecord.mockResolvedValue(mockRecord);

    const { result } = renderHook(() => useKycReview(supplierId));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(mockedService.getKycRecord).toHaveBeenCalledTimes(1);

    act(() => {
      result.current.actions.refetch();
    });

    await waitFor(() => {
      expect(mockedService.getKycRecord).toHaveBeenCalledTimes(2);
    });
  });
});
