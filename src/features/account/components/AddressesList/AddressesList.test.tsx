import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import AddressesList from './AddressesList';
import { customerService } from '@/features/customer/services/customerService';

jest.mock('@/features/customer/services/customerService', () => ({
    customerService: {
        getAddresses: jest.fn(),
        createAddress: jest.fn(),
        updateAddress: jest.fn(),
        deleteAddress: jest.fn(),
    },
}));

jest.mock('@mantine/notifications', () => ({
    notifications: { show: jest.fn() },
}));

const mockedGetAddresses = customerService.getAddresses as jest.Mock;
const mockedCreateAddress = customerService.createAddress as jest.Mock;
const mockedDeleteAddress = customerService.deleteAddress as jest.Mock;

const ADDRESSES = [
    {
        id: 'addr-1',
        fullName: 'Jane Roe',
        addressLine1: '1 Main St',
        addressLine2: 'Flat 2',
        city: 'Mumbai',
        state: 'Maharashtra',
        postalCode: '400001',
        country: 'India',
        phone: '+91 9876543210',
        isPrimary: true,
    },
];

const renderList = () =>
    render(
        <MantineProvider>
            <AddressesList />
        </MantineProvider>
    );

describe('AddressesList', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        mockedGetAddresses.mockResolvedValue(ADDRESSES);
    });

    it('renders the fetched addresses in the table', async () => {
        renderList();

        expect(await screen.findByText('Jane Roe')).toBeInTheDocument();
        expect(screen.getByText('1 Main St, Flat 2')).toBeInTheDocument();
        expect(screen.getByText('Primary')).toBeInTheDocument();
        expect(screen.getByText('+91 9876543210')).toBeInTheDocument();
        expect(mockedGetAddresses).toHaveBeenCalledTimes(1);
    });

    it('shows the empty state when there are no addresses', async () => {
        mockedGetAddresses.mockResolvedValue([]);
        renderList();

        expect(
            await screen.findByText('No addresses found. Add a new address to get started.')
        ).toBeInTheDocument();
    });

    it('opens the add modal and submits the create payload', async () => {
        mockedCreateAddress.mockResolvedValue({});
        renderList();
        await screen.findByText('Jane Roe');

        fireEvent.click(screen.getByRole('button', { name: /add address/i }));
        expect(await screen.findByText('Add New Address')).toBeInTheDocument();

        fireEvent.change(screen.getByLabelText(/full name/i), { target: { value: 'John Doe' } });
        fireEvent.change(screen.getByLabelText(/address line 1/i), { target: { value: '2 High St' } });
        fireEvent.change(screen.getByLabelText(/city/i), { target: { value: 'Pune' } });
        fireEvent.change(screen.getByLabelText(/state/i), { target: { value: 'Maharashtra' } });
        fireEvent.change(screen.getByLabelText(/postal code/i), { target: { value: '411001' } });
        fireEvent.change(screen.getByLabelText(/phone number/i), { target: { value: '+91 1112223334' } });

        fireEvent.click(
            within(screen.getByRole('dialog')).getByRole('button', { name: /^add address$/i })
        );

        await waitFor(() => expect(mockedCreateAddress).toHaveBeenCalledTimes(1));
        expect(mockedCreateAddress).toHaveBeenCalledWith({
            fullName: 'John Doe',
            addressLine1: '2 High St',
            addressLine2: '',
            city: 'Pune',
            state: 'Maharashtra',
            postalCode: '411001',
            country: 'India',
            phone: '+91 1112223334',
            isPrimary: false,
        });
    });

    it('deletes only when the confirm dialog is accepted', async () => {
        mockedDeleteAddress.mockResolvedValue(undefined);
        const confirmSpy = jest.spyOn(window, 'confirm').mockReturnValue(false);
        renderList();
        await screen.findByText('Jane Roe');

        fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
        expect(confirmSpy).toHaveBeenCalledWith('Are you sure you want to delete this address?');
        expect(mockedDeleteAddress).not.toHaveBeenCalled();

        confirmSpy.mockReturnValue(true);
        fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
        await waitFor(() => expect(mockedDeleteAddress).toHaveBeenCalledWith('addr-1'));

        confirmSpy.mockRestore();
    });
});
