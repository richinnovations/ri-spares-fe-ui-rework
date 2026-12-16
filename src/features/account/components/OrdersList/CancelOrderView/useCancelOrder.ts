'use client';

// Cancel-order logic, lifted VERBATIM from the legacy OrdersList component.
// The exact fallback reason string ('I changed my mind') and the 'CUSTOMER'
// role argument are load-bearing — the backend records them as-is.
//
// NOTE: this hook is invoked by OrdersList (not by CancelOrderView) so that
// `cancelReason` and the success modal survive the cancel view unmounting,
// exactly as in the legacy single-component implementation.

import { useState, type Dispatch, type SetStateAction } from 'react';
import { notifications } from '@mantine/notifications';
import { cancellationService } from '@/features/cancellation/services/cancellationService';
import type { CustomerOrder } from '@/features/order/types/order.types';
import { UI_TEXT } from '@/features/shared/config/textConstants';

const text = UI_TEXT.account.orders;

export interface UseCancelOrderArgs {
    selectedOrder: CustomerOrder | null;
    setOrders: Dispatch<SetStateAction<CustomerOrder[]>>;
    /** Clears the cancel-view selection (legacy: setSelectedOrderForCancel(null)). */
    onClose: () => void;
}

export function useCancelOrder({ selectedOrder, setOrders, onClose }: UseCancelOrderArgs) {
    const [cancelReason, setCancelReason] = useState<string>('');
    const [loadingCancel, setLoadingCancel] = useState(false);
    const [successModal, setSuccessModal] = useState<{ open: boolean; message: string }>({ open: false, message: '' });

    const handleConfirmCancel = async () => {
        if (!selectedOrder) return;
        setLoadingCancel(true);
        try {
            const orderId = (selectedOrder.id || selectedOrder.orderId || '').toString().replace('#', '').trim();

            await cancellationService.cancelOrder(orderId, cancelReason || 'I changed my mind', 'CUSTOMER');
            setOrders(prev => prev.map(o =>
                (o.id === orderId || o.orderId === orderId)
                    ? { ...o, orderStatus: 'CANCELLED' }
                    : o
            ));
            onClose();
            setSuccessModal({ open: true, message: text.cancel.successMessage });
        } catch (err) {
            console.error(err);
            notifications.show({ title: text.notifications.errorTitle, message: text.notifications.errorMessage, color: 'red' });
        } finally {
            setLoadingCancel(false);
        }
    };

    const closeSuccessModal = () => setSuccessModal({ open: false, message: '' });

    return {
        cancelReason,
        setCancelReason,
        loadingCancel,
        successModal,
        closeSuccessModal,
        handleConfirmCancel,
    };
}
