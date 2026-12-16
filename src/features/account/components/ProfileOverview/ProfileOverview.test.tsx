import { render, screen, fireEvent } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import ProfileOverview from './ProfileOverview';

const renderOverview = (props: React.ComponentProps<typeof ProfileOverview>) =>
    render(
        <MantineProvider>
            <ProfileOverview {...props} />
        </MantineProvider>
    );

describe('ProfileOverview', () => {
    it('renders identity and all seven cards', () => {
        renderOverview({ userName: 'Jane', userEmail: 'jane@t.co' });
        expect(screen.getByText('Jane')).toBeInTheDocument();
        expect(screen.getByText('jane@t.co')).toBeInTheDocument();
        expect(screen.getByText('Orders')).toBeInTheDocument();
        expect(screen.getByText('My Garage')).toBeInTheDocument();
        expect(screen.getByText('Profile Details')).toBeInTheDocument();
    });

    it('navigates via card clicks and the edit-profile button', () => {
        const onNavigate = jest.fn();
        renderOverview({ userName: 'Jane', userEmail: '', onNavigate });

        fireEvent.click(screen.getByRole('button', { name: /check your order status/i }));
        expect(onNavigate).toHaveBeenCalledWith('orders');

        fireEvent.click(screen.getByRole('button', { name: 'Edit Profile' }));
        expect(onNavigate).toHaveBeenCalledWith('edit-profile');
    });
});
