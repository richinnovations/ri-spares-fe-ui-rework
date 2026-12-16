'use client';

// RFQ response submission, via TanStack Query useMutation. On success it invalidates the
// supplier RFQ list so the new status shows immediately. Failures surface through the
// global MutationCache onError (see providers/QueryProvider.tsx) — no local error toast.

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supplierRfqApi } from '@/lib/api/supplierRfqApi';
import { notifySuccess } from '@/lib/api/notify';
import { qk } from '@/lib/api/queryKeys';
import type { RfqResponseBody } from '@/features/supplier/types/supplier.types';

export function useRfqResponse() {
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationFn: (body: RfqResponseBody) => supplierRfqApi.respondToRfq(body),
        onSuccess: () => {
            notifySuccess('Your RFQ response has been sent successfully', 'Response Submitted');
            queryClient.invalidateQueries({ queryKey: qk.supplier.rfqs() });
        },
    });

    return {
        submitting: mutation.isPending,
        submitResponse: mutation.mutateAsync,
    };
}
