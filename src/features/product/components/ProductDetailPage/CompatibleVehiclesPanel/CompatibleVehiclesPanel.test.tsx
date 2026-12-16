import { render, screen, fireEvent } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { CompatibleVehiclesPanel } from './CompatibleVehiclesPanel';
import type { CompatibilityEntry } from '../../../types/product.types';

const compatByMake: Record<string, CompatibilityEntry[]> = {
    Toyota: [{ manufacturerName: 'Toyota', modelName: 'Innova Hycross' }],
    Honda: [{ manufacturerName: 'Honda', modelName: 'City' }],
    Kia: [{ manufacturerName: 'Kia' }],
    Ford: [{ manufacturerName: 'Ford' }],
    Chevrolet: [{ manufacturerName: 'Chevrolet' }],
    Nissan: [{ manufacturerName: 'Nissan' }],
    Mazda: [{ manufacturerName: 'Mazda' }],
};

describe('CompatibleVehiclesPanel', () => {
    it('renders make rows with model summaries and collapses beyond six', () => {
        render(
            <MantineProvider>
                <CompatibleVehiclesPanel compatByMake={compatByMake} onCheckCompatibility={jest.fn()} />
            </MantineProvider>
        );

        expect(screen.getByText('Compatible Vehicles')).toBeInTheDocument();
        expect(screen.getByText('Toyota')).toBeInTheDocument();
        expect(screen.getByText('Innova Hycross')).toBeInTheDocument();
        expect(screen.queryByText('Mazda')).not.toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: /\+1 more/i }));
        expect(screen.getByText('Mazda')).toBeInTheDocument();
    });

    it('fires the check-compatibility CTA and renders nothing without data', () => {
        const onCheck = jest.fn();
        const { container, rerender } = render(
            <MantineProvider>
                <CompatibleVehiclesPanel compatByMake={compatByMake} onCheckCompatibility={onCheck} />
            </MantineProvider>
        );
        fireEvent.click(screen.getByRole('button', { name: /check compatibility/i }));
        expect(onCheck).toHaveBeenCalled();

        rerender(
            <MantineProvider>
                <CompatibleVehiclesPanel compatByMake={{}} onCheckCompatibility={onCheck} />
            </MantineProvider>
        );
        expect(container.querySelector('h2')).toBeNull();
    });
});
