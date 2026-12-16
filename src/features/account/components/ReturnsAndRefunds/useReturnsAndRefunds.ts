'use client';

// All returns-and-refunds logic, lifted VERBATIM from the legacy component:
// the cancelled-orders fetch and the per-order refund-status loop (with the
// fetched-ids ref guarding against duplicate requests).

import { useState, useEffect, useRef } from 'react';
import { orderService, type Order } from '@/features/order/services/orderService';
import { cancellationService, type RefundStatus } from '@/features/cancellation/services/cancellationService';
import { UI_TEXT } from '@/features/shared/config/textConstants';

const text = UI_TEXT.account.returns;

/** Order shape as the backend actually returns it for this screen (legacy read these keys off `any`). */
export interface CancelledOrder extends Order {
    orderId?: string;
    orderNumber?: string;
    orderStatus?: string;
    totalAmount?: number | string;
}

/** Refund payload keys the legacy component read off `any`. */
export interface RefundDetails extends RefundStatus {
    message?: string;
    paymentId?: string;
    id?: string;
    createdAt?: string;
}

export function useReturnsAndRefunds() {
    const [orders, setOrders] = useState<CancelledOrder[]>([]);
    const [loading, setLoading] = useState(true);
    const [refundStatuses, setRefundStatuses] = useState<Record<string, RefundDetails>>({});
    const fetchedRefundStatuses = useRef(new Set<string>());

    useEffect(() => {
        orderService.listOrders()
            .then((list) => setOrders((list as CancelledOrder[]).filter((o) => (o.orderStatus || o.status)?.toUpperCase() === 'CANCELLED')))
            .catch(console.error)
            .finally(() => setLoading(false));
    }, []);

    useEffect(() => {
        const fetchRefundStatuses = async () => {
            for (const order of orders) {
                const orderId = order.id || order.orderId;
                if (orderId && !refundStatuses[orderId] && !fetchedRefundStatuses.current.has(orderId)) {
                    fetchedRefundStatuses.current.add(orderId);
                    try {
                        const refund = await cancellationService.getRefundStatus(orderId);
                        setRefundStatuses(prev => ({ ...prev, [orderId]: refund }));
                    } catch {
                        fetchedRefundStatuses.current.delete(orderId);
                        setRefundStatuses(prev => ({ ...prev, [orderId]: { status: text.statusUnavailable } }));
                    }
                }
            }
        };

        if (orders.length > 0) {
            fetchRefundStatuses();
        }
    }, [orders, refundStatuses]);

    return { orders, loading, refundStatuses };
}
