import { render, screen, fireEvent } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import OrderTracking from './OrderTracking';

const renderTracking = () =>
    render(
        <MantineProvider>
            <OrderTracking />
        </MantineProvider>
    );

describe('OrderTracking (static demo)', () => {
    it('renders the search view and switches to the mock tracking view', () => {
        renderTracking();
        expect(screen.getByText('Track Your Order')).toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: /view tracking/i }));

        expect(screen.getByText('#96459761')).toBeInTheDocument();
        expect(screen.getByText('Order Activity')).toBeInTheDocument();
        expect(screen.getByText('On The Road')).toBeInTheDocument();
    });

    it('returns to the search view', () => {
        renderTracking();
        fireEvent.click(screen.getByRole('button', { name: /view tracking/i }));
        fireEvent.click(screen.getByRole('button', { name: /back to search/i }));
        expect(screen.getByText('Track Your Order')).toBeInTheDocument();
    });
});
