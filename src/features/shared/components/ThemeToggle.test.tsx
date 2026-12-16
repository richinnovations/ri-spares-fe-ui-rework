import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeToggle } from './ThemeToggle';
import { MantineProvider } from '@mantine/core';

// Mock the Mantine hooks
jest.mock('@mantine/core', () => {
    const actual = jest.requireActual('@mantine/core');
    return {
        ...actual,
        useMantineColorScheme: jest.fn(() => ({
            setColorScheme: jest.fn(),
        })),
        useComputedColorScheme: jest.fn(() => 'light'),
    };
});

describe('ThemeToggle', () => {
    it('renders correctly', () => {
        render(
            <MantineProvider>
                <ThemeToggle />
            </MantineProvider>
        );
        expect(screen.getByRole('button', { name: /toggle color scheme/i })).toBeInTheDocument();
    });

    it('calls setColorScheme on click', () => {
        const setColorSchemeMock = jest.fn();
        require('@mantine/core').useMantineColorScheme.mockImplementation(() => ({
            setColorScheme: setColorSchemeMock,
        }));
        require('@mantine/core').useComputedColorScheme.mockImplementation(() => 'light');

        render(
            <MantineProvider>
                <ThemeToggle />
            </MantineProvider>
        );

        const button = screen.getByRole('button', { name: /toggle color scheme/i });
        fireEvent.click(button);
        expect(setColorSchemeMock).toHaveBeenCalledWith('dark');
    });

    it('toggles from dark to light', () => {
        const setColorSchemeMock = jest.fn();
        require('@mantine/core').useMantineColorScheme.mockImplementation(() => ({
            setColorScheme: setColorSchemeMock,
        }));
        require('@mantine/core').useComputedColorScheme.mockImplementation(() => 'dark');

        render(
            <MantineProvider>
                <ThemeToggle />
            </MantineProvider>
        );

        const button = screen.getByRole('button', { name: /toggle color scheme/i });
        fireEvent.click(button);
        expect(setColorSchemeMock).toHaveBeenCalledWith('light');
    });
});
