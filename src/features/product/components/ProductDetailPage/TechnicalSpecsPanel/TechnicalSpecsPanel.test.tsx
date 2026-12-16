import { render, screen } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { TechnicalSpecsPanel } from './TechnicalSpecsPanel';

describe('TechnicalSpecsPanel', () => {
    it('injects part number and brand ahead of spec rows', () => {
        render(
            <MantineProvider>
                <TechnicalSpecsPanel
                    partNo="13568-09130"
                    brandName="Toyota Genuine Parts"
                    specRows={[{ label: 'Material', value: 'HNBR' }]}
                    interchanges={[]}
                />
            </MantineProvider>
        );

        expect(screen.getByText('OEM Technical Specifications')).toBeInTheDocument();
        expect(screen.getByText('13568-09130')).toBeInTheDocument();
        expect(screen.getByText('Toyota Genuine Parts')).toBeInTheDocument();
        expect(screen.getByText('Material')).toBeInTheDocument();
        expect(screen.getByText('HNBR')).toBeInTheDocument();
        expect(screen.queryByText('OE References')).not.toBeInTheDocument();
    });

    it('renders OE references from interchanges', () => {
        render(
            <MantineProvider>
                <TechnicalSpecsPanel
                    partNo="13568-09130"
                    brandName=""
                    specRows={[]}
                    interchanges={[
                        { partNumber: '068115561B', brandName: 'VW' },
                        { partNumber: 'no-brand-part' },
                    ]}
                />
            </MantineProvider>
        );

        expect(screen.getByText('OE References')).toBeInTheDocument();
        expect(screen.getByText(/068115561B \(VW\), no-brand-part/)).toBeInTheDocument();
    });
});
