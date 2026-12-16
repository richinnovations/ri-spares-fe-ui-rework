'use client';

// All Orders list logic, lifted VERBATIM from the legacy OrdersList component:
// orders fetch, per-order refund-status loop for CANCELLED orders, vehicles
// fetch, search/status/date/vehicle filter state + filtering logic, lazy
// expand (detail fetch on first open) and cancel/return view selection.

import { useState, useEffect, useRef } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  fetchGarage,
  selectGarageStatus,
  selectGarageVehicles,
} from '@/features/garage/store/garageSlice';
import { orderService } from '@/features/order/services/orderService';
import { cancellationService } from '@/features/cancellation/services/cancellationService';
import type { CustomerOrder } from '@/features/order/types/order.types';

export function useOrdersList() {
    const [selectedOrderForCancel, setSelectedOrderForCancel] = useState<CustomerOrder | null>(null);

    const [orders, setOrders] = useState<CustomerOrder[]>([]);
    const [loadingOrders, setLoadingOrders] = useState(true);
    const [refundStatuses, setRefundStatuses] = useState<Record<string, string>>({});
    const fetchedRefundStatuses = useRef(new Set<string>());

    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<string | null>(null);
    const [dateFilter, setDateFilter] = useState<string | null>(null);

    // Vehicle filter reads the shared garage slice (fetched once app-wide).
    const dispatch = useAppDispatch();
    const vehicles = useAppSelector(selectGarageVehicles);
    const garageStatus = useAppSelector(selectGarageStatus);
    const [vehicleFilter, setVehicleFilter] = useState<string | null>(null);

    useEffect(() => {
        if (garageStatus === 'idle') dispatch(fetchGarage());
    }, [garageStatus, dispatch]);

    useEffect(() => {
        orderService.listOrders()
            // Boundary cast: `listOrders()` returns the open `Order` DTO
            // (`{ id, status, [key: string]: unknown }`). This is the ONE place
            // raw order payloads enter the Orders tab; we narrow them to the
            // all-optional `CustomerOrder` shape that every view reads
            // defensively (see order.types.ts).
            .then((data) => setOrders(data as CustomerOrder[]))
            .catch(() => setOrders([]))
            .finally(() => setLoadingOrders(false));
    }, []);

    useEffect(() => {
        const fetchRefundStatuses = async () => {
            const cancelledOrders = orders.filter(o => (o.orderStatus || o.status)?.toUpperCase() === 'CANCELLED');
            for (const order of cancelledOrders) {
                const orderId = order.id || order.orderId;
                if (orderId && !refundStatuses[orderId] && !fetchedRefundStatuses.current.has(orderId)) {
                    fetchedRefundStatuses.current.add(orderId);
                    try {
                        const refund = await cancellationService.getRefundStatus(orderId);
                        setRefundStatuses(prev => ({
                            ...prev,
                            [orderId]: refund.status || 'Refund Initiated',
                        }));
                    } catch (err) {
                        console.error('[Refund Status Fetch Error]', err);
                        fetchedRefundStatuses.current.delete(orderId);
                        setRefundStatuses(prev => ({ ...prev, [orderId]: 'Status Unavailable' }));
                    }
                }
            }
        };

        if (orders.length > 0) {
            fetchRefundStatuses();
        }
    }, [orders, refundStatuses]);

    // Return view selection (the wizard's own state lives in useReturnWizard)
    const [selectedOrderForReturn, setSelectedOrderForReturn] = useState<CustomerOrder | null>(null);

    const handleExpandOrder = async (orderId: string | null) => {
        if (!orderId) return;
        const order = orders.find(o => o.id === orderId);
        if (order && ((order.quote?.lineItems && order.quote.lineItems.length > 0) || (order.orderItems && order.orderItems.length > 0))) {
            return;
        }

        try {
            const detail = await orderService.getOrder(orderId);
            setOrders(prev => prev.map(o => o.id === orderId ? { ...o, ...detail } : o));
        } catch (err) {
            console.error('[Expand Details Error]', err);
        }
    };

    const filteredOrders = orders.filter(order => {
        const status = (order.orderStatus || order.status || 'PENDING').toUpperCase();

        // 1. Status Filter
        if (statusFilter) {
            if (statusFilter === 'Delivered' && status !== 'DELIVERED') return false;
            if (statusFilter === 'In Progress' && !['IN PROGRESS', 'PENDING', 'PLACED', 'CONFIRMED', 'PROCESSING', 'SHIPPED'].includes(status)) return false;
            if (statusFilter === 'Cancelled' && !['CANCELLED', 'CANCELED'].includes(status)) return false;
        }

        // 2. Date Filter
        if (dateFilter) {
            const createdAt = order.createdAt ? new Date(order.createdAt) : null;
            if (!createdAt) return false;

            const now = new Date();
            if (dateFilter === 'Last 30 Days') {
                const thirtyDaysAgo = new Date();
                thirtyDaysAgo.setDate(now.getDate() - 30);
                if (createdAt < thirtyDaysAgo) return false;
            } else if (dateFilter === 'Last 6 Months') {
                const sixMonthsAgo = new Date();
                sixMonthsAgo.setMonth(now.getMonth() - 6);
                if (createdAt < sixMonthsAgo) return false;
            } else if (dateFilter === '2026') {
                if (createdAt.getFullYear() !== 2026) return false;
            }
        }

        // 3. Search Filter
        if (searchQuery) {
            const query = searchQuery.toLowerCase().trim();
            const idText = (order.orderNumber || order.id || '').toLowerCase();
            const lineItems = (order.quote?.lineItems || order.orderItems || []);

            const hasMatchingItem = lineItems.some((item) => {
                const part = item.catalogItem?.part || item.catalogItem;
                const name = (part?.partName || '').toLowerCase();
                const partNum = (part?.partNumber || '').toLowerCase();
                return name.includes(query) || partNum.includes(query);
            });

            if (!idText.includes(query) && !hasMatchingItem) return false;
        }

        return true;
    });

    return {
        orders,
        setOrders,
        loadingOrders,
        refundStatuses,
        filteredOrders,
        searchQuery,
        setSearchQuery,
        statusFilter,
        setStatusFilter,
        dateFilter,
        setDateFilter,
        vehicles,
        vehicleFilter,
        setVehicleFilter,
        selectedOrderForCancel,
        setSelectedOrderForCancel,
        selectedOrderForReturn,
        setSelectedOrderForReturn,
        handleExpandOrder,
    };
}
