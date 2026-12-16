import { render, screen, fireEvent } from '@testing-library/react';
import { AccountNav } from './AccountNav';

const renderNav = (activeTab: Parameters<typeof AccountNav>[0]['activeTab'] = 'overview') => {
    const onNavigate = jest.fn();
    const onLogout = jest.fn();
    render(<AccountNav activeTab={activeTab} onNavigate={onNavigate} onLogout={onLogout} />);
    return { onNavigate, onLogout };
};

describe('AccountNav', () => {
    it('marks the active item with aria-current', () => {
        renderNav('overview');
        expect(screen.getByRole('button', { name: /overview/i })).toHaveAttribute('aria-current', 'page');
        expect(screen.getByRole('button', { name: /my garage/i })).not.toHaveAttribute('aria-current');
    });

    it('expands group children when a grouped tab is active', () => {
        renderNav('tracking');
        expect(screen.getByRole('button', { name: 'Orders' })).toHaveAttribute('aria-current', 'page');
        expect(screen.getByRole('button', { name: 'Track Orders' })).toHaveAttribute('aria-current', 'page');
        expect(screen.getByRole('button', { name: 'All Orders' })).not.toHaveAttribute('aria-current');
    });

    it('navigates to the first child when a group header is clicked', () => {
        const { onNavigate } = renderNav('overview');
        fireEvent.click(screen.getByRole('button', { name: 'Orders' }));
        expect(onNavigate).toHaveBeenCalledWith('orders');
    });

    it('fires logout', () => {
        const { onLogout } = renderNav();
        fireEvent.click(screen.getByRole('button', { name: /logout/i }));
        expect(onLogout).toHaveBeenCalled();
    });
});
