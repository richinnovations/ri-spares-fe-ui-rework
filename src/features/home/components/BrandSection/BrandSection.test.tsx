import { render, screen } from '@testing-library/react';
import BrandSection from './BrandSection';
import { MantineProvider } from '@mantine/core';

window.HTMLElement.prototype.scrollTo = jest.fn();

// Mock UI properties
jest.mock('@/features/shared/config/textConstants', () => ({
    UI_TEXT: {
        brandSection: {
            titleStart: 'Shop by ',
            titleHighlight: 'Brand',
            viewAll: 'View All Brands',
            brands: ['Brand A', 'Brand B'],
        },
    },
}));

describe('BrandSection', () => {
    const renderComponent = () => render(
        <MantineProvider>
            <BrandSection />
        </MantineProvider>
    );

    it('renders the title correctly', () => {
        renderComponent();

        const title = screen.getByRole('heading', { level: 2 });
        expect(title).toHaveTextContent(/Shop by/i);
        expect(title).toHaveTextContent(/Brand/i);
    });

    it('renders brand cards with logos', () => {
        renderComponent();

        // Check for some of the hardcoded brands in MOCK_BRANDS
        expect(screen.getByText('Audi')).toBeInTheDocument();
        expect(screen.getByText('BMW')).toBeInTheDocument();
        expect(screen.getByText('Toyota')).toBeInTheDocument();

        // Check for images
        const images = screen.getAllByRole('img');
        expect(images.length).toBeGreaterThan(0);
        expect(images[0]).toHaveAttribute('src', expect.stringContaining('audi'));
    });

    it('links to the vehicle finder', () => {
        renderComponent();
        expect(screen.getByRole('link', { name: /Find parts by vehicle/i })).toHaveAttribute('href', '/#vehicle-search');
    });

    it('renders the scroll arrow controls', () => {
        renderComponent();
        expect(screen.getByRole('button', { name: /scroll brands left/i })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /scroll brands right/i })).toBeInTheDocument();
    });
});
