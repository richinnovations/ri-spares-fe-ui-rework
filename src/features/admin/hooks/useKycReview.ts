/**
 * KYC Review Hook
 * 
 * Manages KYC review page state and actions (approve, reject, resubmit).
 * Fetches full KYC record on mount and provides mutation functions.
 */

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { notifications } from '@mantine/notifications';
import { adminKycService } from '../services/adminKycService';
import type {
  KycRecord,
  KycApproveBody,
  KycRejectBody,
  KycResubmitRequestBody,
} from '../types/admin.types';

export function useKycReview(supplierId: string) {
  const router = useRouter();
  const [record, setRecord] = useState<KycRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Action loading states
  const [approving, setApproving] = useState(false);
  const [rejecting, setRejecting] = useState(false);
  const [requestingResubmit, setRequestingResubmit] = useState(false);

  const fetchRecord = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await adminKycService.getKycRecord(supplierId);
      setRecord(data);
    } catch (err: any) {
      console.error('Failed to fetch KYC record:', err);
      setError(err.message || 'Failed to load KYC record');
    } finally {
      setLoading(false);
    }
  }, [supplierId]);

  useEffect(() => {
    fetchRecord();
  }, [fetchRecord]);

  const approve = useCallback(
    async (body: KycApproveBody) => {
      setApproving(true);

      try {
        const updated = await adminKycService.approveKyc(supplierId, body);
        setRecord(updated);

        notifications.show({
          title: 'KYC Approved',
          message: 'The supplier has been approved and can now list parts',
          color: 'green',
        });

        // Navigate back to queue after short delay
        setTimeout(() => router.push('/admin/kyc'), 1500);
      } catch (err: any) {
        console.error('Failed to approve KYC:', err);
        notifications.show({
          title: 'Approval Failed',
          message: err.message || 'Failed to approve KYC application',
          color: 'red',
        });
      } finally {
        setApproving(false);
      }
    },
    [supplierId, router]
  );

  const reject = useCallback(
    async (body: KycRejectBody) => {
      setRejecting(true);

      try {
        const updated = await adminKycService.rejectKyc(supplierId, body);
        setRecord(updated);

        notifications.show({
          title: 'KYC Rejected',
          message: 'The supplier has been notified of the rejection',
          color: 'orange',
        });

        setTimeout(() => router.push('/admin/kyc'), 1500);
      } catch (err: any) {
        console.error('Failed to reject KYC:', err);
        notifications.show({
          title: 'Rejection Failed',
          message: err.message || 'Failed to reject KYC application',
          color: 'red',
        });
      } finally {
        setRejecting(false);
      }
    },
    [supplierId, router]
  );

  const requestResubmit = useCallback(
    async (body: KycResubmitRequestBody) => {
      setRequestingResubmit(true);

      try {
        const updated = await adminKycService.requestResubmit(supplierId, body);
        setRecord(updated);

        notifications.show({
          title: 'Resubmission Requested',
          message: 'The supplier has been notified to resubmit documents',
          color: 'blue',
        });

        setTimeout(() => router.push('/admin/kyc'), 1500);
      } catch (err: any) {
        console.error('Failed to request resubmit:', err);
        notifications.show({
          title: 'Request Failed',
          message: err.message || 'Failed to request resubmission',
          color: 'red',
        });
      } finally {
        setRequestingResubmit(false);
      }
    },
    [supplierId, router]
  );

  return {
    record,
    loading,
    error,
    actions: {
      approve,
      reject,
      requestResubmit,
      refetch: fetchRecord,
    },
    actionStates: {
      approving,
      rejecting,
      requestingResubmit,
    },
  };
}
