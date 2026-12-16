import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import ProfileDetails from './ProfileDetails';
import { customerService } from '@/features/customer/services/customerService';
import { notifications } from '@mantine/notifications';

jest.mock('@/features/customer/services/customerService', () => ({
    customerService: {
        getProfile: jest.fn(),
        updateProfile: jest.fn(),
    },
}));

jest.mock('@mantine/notifications', () => ({
    notifications: { show: jest.fn() },
}));

const mockedGetProfile = customerService.getProfile as jest.Mock;
const mockedUpdateProfile = customerService.updateProfile as jest.Mock;
const mockedNotify = notifications.show as jest.Mock;

const PROFILE = { id: 'u1', fullName: '  John Doe ', email: 'john@x.co', phone: '555-0101' };

const renderProfile = (props: { defaultView?: 'profile' | 'edit' | 'password' } = {}) =>
    render(
        <MantineProvider>
            <ProfileDetails {...props} />
        </MantineProvider>,
    );

describe('ProfileDetails', () => {
    beforeEach(() => {
        mockedGetProfile.mockReset();
        mockedUpdateProfile.mockReset();
        mockedNotify.mockReset();
        mockedGetProfile.mockResolvedValue(PROFILE);
    });

    it('loads the profile and renders the edit view by default', async () => {
        renderProfile();

        expect(await screen.findByText('Edit Profile')).toBeInTheDocument();
        // Default normalizer trims display values; the raw input keeps the padding.
        expect(screen.getByDisplayValue('John Doe')).toBeInTheDocument();
        expect(screen.getByDisplayValue('john@x.co')).toBeInTheDocument();
        expect(mockedGetProfile).toHaveBeenCalledTimes(1);
    });

    it('submits the trimmed fullName/email/phone payload and notifies success', async () => {
        mockedUpdateProfile.mockResolvedValue(PROFILE);
        renderProfile();
        await screen.findByText('Edit Profile');

        fireEvent.click(screen.getByRole('button', { name: /update profile information/i }));

        await waitFor(() => {
            expect(mockedUpdateProfile).toHaveBeenCalledWith({
                fullName: 'John Doe',
                email: 'john@x.co',
                phone: '555-0101',
            });
        });
        await waitFor(() => {
            expect(mockedNotify).toHaveBeenCalledWith(
                expect.objectContaining({ title: 'Success', message: 'Profile updated successfully!', color: 'green' }),
            );
        });
    });

    it('renders the read-only profile view when defaultView="profile"', async () => {
        renderProfile({ defaultView: 'profile' });

        expect(await screen.findByText('Profile')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /add profile information/i })).toBeInTheDocument();
        expect(screen.getAllByDisplayValue('- Not added -').length).toBe(3);
    });

    it('switches to the reset-password view and back', async () => {
        renderProfile();
        await screen.findByText('Edit Profile');

        fireEvent.click(screen.getByRole('button', { name: /change password/i }));
        expect(screen.getByText('Reset Password')).toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: /back to profile/i }));
        expect(screen.getByText('Edit Profile')).toBeInTheDocument();
    });
});
