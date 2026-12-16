import { render, screen, fireEvent } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import AccountLayout from './AccountLayout';
import authReducer from '@/store/modules/auth/slice';
import { getSession, clearSession } from '@/lib/api/auth';

const mockPush = jest.fn();
jest.mock('next/navigation', () => ({
    useRouter: () => ({ push: mockPush }),
}));

jest.mock('@/lib/api/auth', () => ({
    getSession: jest.fn(),
    clearSession: jest.fn(),
}));

// Tab panels are heavyweight legacy components — stub them; the layout test
// only cares about which panel is mounted.
jest.mock('../ProfileOverview', () => {
    const Stub = () => <div data-testid="panel-overview" />;
    Stub.displayName = 'ProfileOverviewStub';
    return Stub;
});
jest.mock('../OrdersList', () => {
    const Stub = () => <div data-testid="panel-orders" />;
    Stub.displayName = 'OrdersListStub';
    return Stub;
});
jest.mock('../OrderTracking', () => {
    const Stub = () => <div data-testid="panel-tracking" />;
    Stub.displayName = 'OrderTrackingStub';
    return Stub;
});
jest.mock('../ProfileDetails', () => {
    const Stub = () => <div data-testid="panel-profile" />;
    Stub.displayName = 'ProfileDetailsStub';
    return Stub;
});
jest.mock('@/features/garage/components/GarageTab', () => {
    const Stub = () => <div data-testid="panel-garage" />;
    Stub.displayName = 'GarageTabStub';
    return Stub;
});
jest.mock('../QuotesList', () => {
    const Stub = () => <div data-testid="panel-quotes" />;
    Stub.displayName = 'QuotesListStub';
    return Stub;
});
jest.mock('../AddressesList', () => {
    const Stub = () => <div data-testid="panel-addresses" />;
    Stub.displayName = 'AddressesListStub';
    return Stub;
});
jest.mock('../ReturnsAndRefunds', () => {
    const Stub = () => <div data-testid="panel-returns" />;
    Stub.displayName = 'ReturnsAndRefundsStub';
    return Stub;
});

const mockedGetSession = getSession as jest.Mock;
const mockedClearSession = clearSession as jest.Mock;

const renderLayout = () => {
    const store = configureStore({ reducer: { auth: authReducer } });
    render(
        <Provider store={store}>
            <MantineProvider>
                <AccountLayout />
            </MantineProvider>
        </Provider>
    );
    return store;
};

describe('AccountLayout', () => {
    beforeEach(() => {
        mockPush.mockClear();
        mockedClearSession.mockClear();
        mockedGetSession.mockReturnValue({ loggedIn: true, name: 'Jane', email: 'jane@t.co' });
        window.history.replaceState(null, '', '/account');
    });

    it('redirects to login when there is no customer session', () => {
        mockedGetSession.mockReturnValue({ loggedIn: false });
        renderLayout();
        expect(mockPush).toHaveBeenCalledWith('/auth/login');
    });

    it('renders the overview panel and the user name by default', () => {
        renderLayout();
        expect(screen.getByTestId('panel-overview')).toBeInTheDocument();
        expect(screen.getByText('Jane')).toBeInTheDocument();
    });

    it('honours the ?tab= deep link for orders', () => {
        window.history.replaceState(null, '', '/account?tab=orders');
        renderLayout();
        expect(screen.getByTestId('panel-orders')).toBeInTheDocument();
    });

    it('switches panels from the nav rail', () => {
        renderLayout();
        fireEvent.click(screen.getByRole('button', { name: /quotes \/ rfqs/i }));
        expect(screen.getByTestId('panel-quotes')).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: /my garage/i }));
        expect(screen.getByTestId('panel-garage')).toBeInTheDocument();
    });

    it('logs out via the auth slice + session clear', () => {
        // jsdom cannot intercept the hard `window.location.href = '/'` redirect
        // (navigation is a no-op there); the dispatch + session clear are the
        // observable contract.
        const store = renderLayout();
        fireEvent.click(screen.getByRole('button', { name: /logout/i }));

        expect(store.getState().auth.status).toBe('guest');
        expect(mockedClearSession).toHaveBeenCalledWith('customer');
    });
});
