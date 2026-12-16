import type { Tone } from '@/types/ui';

/** Single source for order status → Tag tone (replaces per-file color switches). */
export function orderStatusTone(status: string | undefined): Tone {
    switch (status?.toUpperCase()) {
        case 'IN PROGRESS':
        case 'IN_PROGRESS':
        case 'PENDING':
            return 'warning';
        case 'COMPLETED':
        case 'DELIVERED':
            return 'success';
        case 'CANCELED':
        case 'CANCELLED':
            return 'error';
        default:
            return 'neutral';
    }
}

/** Display label parity with the legacy list ("DELIVERED" → "Delivered", pending family → "In Progress"). */
export function orderStatusLabel(status: string | undefined): string {
    const upper = status?.toUpperCase();
    if (upper === 'DELIVERED') return 'Delivered';
    if (upper === 'IN_PROGRESS' || upper === 'PENDING') return 'In Progress';
    return status ?? '';
}
