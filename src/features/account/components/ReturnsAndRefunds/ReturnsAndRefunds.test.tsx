import { render, screen } from '@testing-library/react';
import ReturnsAndRefunds from './ReturnsAndRefunds';
import { orderService } from '@/features/order/services/orderService';
import { cancellationService } from '@/features/cancellation/services/cancellationService';

jest.mock('@/features/order/services/orderService', () => ({
    orderService: { listOrders: jest.fn() },
}));

jest.mock('@/features/cancellation/services/cancellationService', () => ({
    cancellationService: { getRefundStatus: jest.fn() },
}));

const mockedListOrders = orderService.listOrders as jest.Mock;
const mockedGetRefundStatus = cancellationService.getRefundStatus as jest.Mock;

const CANCELLED_ORDER = {
    id: 'order-aaaa1111',
    status: 'CANCELLED',
    orderNumber: 'PO-77',
    totalAmount: 50,
};

const DELIVERED_ORDER = { id: 'order-bbbb2222', status: 'DELIVERED' };

describe('ReturnsAndRefunds', () => {
    beforeEach(() => {
        mockedListOrders.mockReset();
        mockedGetRefundStatus.mockReset();
    });

    it('shows the empty state when there are no cancelled orders', async () => {
        mockedListOrders.mockResolvedValue([DELIVERED_ORDER]);

        render(<ReturnsAndRefunds />);

        expect(await screen.findByText('No returns or refunds found.')).toBeInTheDocument();
        expect(mockedGetRefundStatus).not.toHaveBeenCalled();
    });

    it('renders cancelled orders with their fetched refund statuses', async () => {
        mockedListOrders.mockResolvedValue([CANCELLED_ORDER, DELIVERED_ORDER]);
        mockedGetRefundStatus.mockResolvedValue({
            status: 'REFUND_PROCESSED',
            amount: 42.5,
            paymentId: 'pay_9',
            createdAt: '2026-01-02T10:00:00Z',
        });

        render(<ReturnsAndRefunds />);

        expect(await screen.findByText('PO-77')).toBeInTheDocument();
        // Delivered orders are filtered out — only the cancelled one queries a refund.
        expect(mockedGetRefundStatus).toHaveBeenCalledTimes(1);
        expect(mockedGetRefundStatus).toHaveBeenCalledWith('order-aaaa1111');

        // Status appears in the summary tag and in the detail panel.
        expect((await screen.findAllByText('REFUND_PROCESSED')).length).toBe(2);
        // Refund amount comes from the refund payload, not the order total.
        expect((await screen.findAllByText('$42.50')).length).toBe(2);
        expect(screen.getByText('pay_9')).toBeInTheDocument();
    });

    it('falls back to the processing tag while no refund status is loaded', async () => {
        mockedListOrders.mockResolvedValue([CANCELLED_ORDER]);
        mockedGetRefundStatus.mockReturnValue(new Promise(() => undefined)); // never resolves

        render(<ReturnsAndRefunds />);

        expect(await screen.findByText('PO-77')).toBeInTheDocument();
        expect(screen.getByText('Processing Refund')).toBeInTheDocument();
        // Order total is the amount fallback.
        expect(screen.getAllByText('$50.00').length).toBe(2);
    });
});
