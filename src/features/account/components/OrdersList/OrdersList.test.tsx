import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import OrdersList from './OrdersList';
import { orderService } from '@/features/order/services/orderService';
import { cancellationService } from '@/features/cancellation/services/cancellationService';
import garageReducer from '@/features/garage/store/garageSlice';
import { garageService } from '@/features/garage/services/garageService';

jest.mock('next/navigation', () => ({
    useRouter: () => ({ push: jest.fn() }),
}));

jest.mock('@/features/order/services/orderService', () => ({
    orderService: {
        listOrders: jest.fn(),
        getOrder: jest.fn(),
    },
}));

jest.mock('@/features/cancellation/services/cancellationService', () => ({
    cancellationService: {
        cancelOrder: jest.fn(),
        getRefundStatus: jest.fn(),
    },
}));

// The garage filter reads the shared garage slice; its thunk calls garageService.
jest.mock('@/features/garage/services/garageService', () => ({
    garageService: {
        getVehicles: jest.fn(),
    },
}));

// OrderRow renders PartThumb (react-query + imageService); resolve to a miss
// so line items deterministically show the icon fallback.
jest.mock('@/features/shared/services/imageService', () => ({
    imageService: {
        partCategoryImage: jest.fn().mockResolvedValue({ image_url: null, thumb_url: null, matched: null }),
        partImageByName: jest.fn().mockResolvedValue({ image_url: null, thumb_url: null, matched: null }),
    },
}));

const mockedListOrders = orderService.listOrders as jest.Mock;
const mockedGetOrder = orderService.getOrder as jest.Mock;
const mockedCancelOrder = cancellationService.cancelOrder as jest.Mock;
const mockedGetRefundStatus = cancellationService.getRefundStatus as jest.Mock;
const mockedGetVehicles = garageService.getVehicles as jest.Mock;

const DELIVERED_ORDER = {
    id: 'order-1111aaaa',
    orderNumber: '#A1',
    orderStatus: 'DELIVERED',
    createdAt: '2026-06-01T10:00:00Z',
    updatedAt: '2026-06-05T10:00:00Z',
    totalAmount: 120,
    orderItems: [
        {
            quantity: 2,
            price: 60,
            catalogItem: { part: { partName: 'Brake Pad Set', partNumber: 'BP-9' } },
        },
    ],
};

const PENDING_ORDER = {
    id: 'order-2222bbbb',
    orderNumber: '#B2',
    orderStatus: 'PENDING',
    createdAt: '2026-06-10T10:00:00Z',
    totalAmount: 50,
    orderItems: [],
};

const renderList = () =>
    render(
        <Provider store={configureStore({ reducer: { garage: garageReducer } })}>
            <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
                <MantineProvider>
                    <OrdersList />
                </MantineProvider>
            </QueryClientProvider>
        </Provider>
    );

describe('OrdersList', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        mockedGetVehicles.mockResolvedValue([]);
        mockedListOrders.mockResolvedValue([DELIVERED_ORDER, PENDING_ORDER]);
        mockedGetOrder.mockResolvedValue({ ...PENDING_ORDER, orderItems: [{ quantity: 1, price: 50 }] });
        mockedGetRefundStatus.mockResolvedValue({ status: 'REFUND_INITIATED' });
        mockedCancelOrder.mockResolvedValue({ orderId: 'order-2222bbbb', status: 'CANCELLED' });
    });

    it('renders fetched orders with status Tags', async () => {
        renderList();

        expect(await screen.findByText('#A1')).toBeInTheDocument();
        expect(screen.getByText('#B2')).toBeInTheDocument();
        // orderStatusLabel parity: DELIVERED → "Delivered", PENDING → "In Progress".
        // Scoped to the row controls because the Status <select> options carry the same text.
        expect(within(screen.getByRole('button', { name: /#A1/ })).getByText('Delivered')).toBeInTheDocument();
        expect(within(screen.getByRole('button', { name: /#B2/ })).getByText('In Progress')).toBeInTheDocument();
    });

    it('narrows the list with the status filter', async () => {
        renderList();
        await screen.findByText('#A1');

        fireEvent.change(screen.getByRole('combobox', { name: 'Status' }), {
            target: { value: 'Delivered' },
        });

        expect(screen.getByText('#A1')).toBeInTheDocument();
        expect(screen.queryByText('#B2')).not.toBeInTheDocument();
    });

    it('narrows the list with the search query', async () => {
        renderList();
        await screen.findByText('#A1');

        fireEvent.change(screen.getByLabelText('Search'), { target: { value: 'brake pad' } });

        expect(screen.getByText('#A1')).toBeInTheDocument();
        expect(screen.queryByText('#B2')).not.toBeInTheDocument();
    });

    it('lazily fetches order details on expand only when line items are missing', async () => {
        renderList();
        await screen.findByText('#A1');

        // #B2 has no line items → expanding triggers getOrder
        fireEvent.click(screen.getByText('#B2'));
        await waitFor(() => expect(mockedGetOrder).toHaveBeenCalledWith('order-2222bbbb'));

        // #A1 already has orderItems → expanding must NOT refetch
        fireEvent.click(screen.getByText('#A1'));
        await waitFor(() => expect(mockedGetOrder).toHaveBeenCalledTimes(1));
    });

    it('cancels with the exact fallback reason and CUSTOMER role, flipping status optimistically', async () => {
        renderList();
        await screen.findByText('#B2');

        fireEvent.click(screen.getByRole('button', { name: 'Cancel Order' }));
        expect(await screen.findByText('Are you sure you want to cancel?')).toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: 'Confirm Cancel' }));

        await waitFor(() =>
            expect(mockedCancelOrder).toHaveBeenCalledWith('order-2222bbbb', 'I changed my mind', 'CUSTOMER')
        );

        // Back on the list: optimistic flip → CANCELLED tag + success modal
        expect(await screen.findByText('CANCELLED')).toBeInTheDocument();
        expect(
            screen.getByText('Order has been successfully cancelled and payment reverse has been initiated.')
        ).toBeInTheDocument();
    });

    it('sends the selected radio reason when one is chosen', async () => {
        renderList();
        await screen.findByText('#B2');

        fireEvent.click(screen.getByRole('button', { name: 'Cancel Order' }));
        await screen.findByText('Are you sure you want to cancel?');

        fireEvent.click(screen.getByLabelText('Wrong part selected'));
        fireEvent.click(screen.getByRole('button', { name: 'Confirm Cancel' }));

        await waitFor(() =>
            expect(mockedCancelOrder).toHaveBeenCalledWith('order-2222bbbb', 'Wrong part selected', 'CUSTOMER')
        );
    });

    it('advances the return wizard through the 5-step machine', async () => {
        renderList();
        await screen.findByText('#A1');

        fireEvent.click(screen.getByRole('button', { name: 'Return Order' }));

        // Step 0
        expect(await screen.findByText('Select product(s) you want to return:')).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'Next' }));

        // Step 1 — DELIVERED (not COMPLETED) → "refund" wording
        expect(screen.getByText('Select the reason for your refund')).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'Next' }));

        // Step 2
        expect(screen.getByText('Choose the method for receiving payment')).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'Next' }));

        // Step 3 — submit
        expect(screen.getByText('Review your return request')).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'Submit' }));

        // Step 4 — success
        expect(screen.getByText('Your return request has been successfully received.')).toBeInTheDocument();

        // Track Return status closes the wizard and resets to the list
        fireEvent.click(screen.getByRole('button', { name: 'Track Return status' }));
        expect(await screen.findByText('All Orders')).toBeInTheDocument();
    });

    it('closes the return wizard when Previous is pressed on step 0', async () => {
        renderList();
        await screen.findByText('#A1');

        fireEvent.click(screen.getByRole('button', { name: 'Return Order' }));
        await screen.findByText('Select product(s) you want to return:');

        fireEvent.click(screen.getByRole('button', { name: 'Previous' }));
        expect(await screen.findByText('All Orders')).toBeInTheDocument();
    });
});
