import { render, screen } from '@testing-library/react';
import ActionBanners from './ActionBanners';
import { MantineProvider } from '@mantine/core';

// Mock next/navigation
jest.mock('next/navigation', () => ({
    useRouter: () => ({
        push: jest.fn(),
    }),
    usePathname: () => '/',
}));

describe('ActionBanners', () => {
    it('renders the VIN banner with correct text and button', () => {
        render(
            <MantineProvider>
                <ActionBanners />
            </MantineProvider>
        );

        expect(screen.getByRole('heading', { level: 2, name: /Identify by VIN/i })).toBeInTheDocument();
        expect(screen.getByText(/Scan your VIN barcode to find perfect-fit parts/i)).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /Scan VIN/i })).toBeInTheDocument();
    });

    it('renders the AI Search banner with correct text and button', () => {
        render(
            <MantineProvider>
                <ActionBanners />
            </MantineProvider>
        );

        expect(screen.getByRole('heading', { level: 2, name: /Smart AI Search/i })).toBeInTheDocument();
        expect(screen.getByText(/Just describe the problem or the part you need/i)).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /Try AI Search/i })).toBeInTheDocument();
    });
});
