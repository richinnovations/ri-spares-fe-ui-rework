import { render, screen, fireEvent } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { FitmentCheck } from './FitmentCheck';
import { useResolveVehicle, useResolveByVin } from '@/features/search/hooks/useResolver';
import { useCheckCompatibility } from '../../../hooks/useCheckCompatibility';
import type { CompatibilityEntry, VehicleContext } from '../../../types/product.types';

jest.mock('@/features/search/hooks/useResolver', () => ({
    useResolveVehicle: jest.fn(),
    useResolveByVin: jest.fn(),
}));

jest.mock('../../../hooks/useCheckCompatibility', () => ({
    useCheckCompatibility: jest.fn(),
}));

const mockedResolveVehicle = useResolveVehicle as jest.Mock;
const mockedResolveByVin = useResolveByVin as jest.Mock;
const mockedCheckCompatibility = useCheckCompatibility as jest.Mock;

const idleQuery = { data: undefined, isFetching: false, isError: false };

const COMPAT: CompatibilityEntry[] = [
    { manufacturerName: 'Toyota', modelName: 'Innova Hycross' },
];

const pipelineVerdict = (status: string, message: string | null = null) => ({
    data: {
        fitmentAvailable: true,
        verdict: {
            status,
            confidence: 60,
            message,
            part: { partNumber: 'P-100', brandName: 'FEBI', partName: 'Link Rod', genericArticleId: 1 },
            vehicle: {
                linkageTargetId: 129728,
                makeName: 'Hyundai',
                modelName: 'Sonata',
                variantName: '2.4',
                yearFrom: 2014,
                yearTo: null,
            },
        },
    },
    isFetching: false,
    isError: false,
});

const renderFitment = (vehicleContext: VehicleContext | null = null) =>
    render(
        <MantineProvider>
            <FitmentCheck partNumber="P-100" compatibility={COMPAT} vehicleContext={vehicleContext} />
        </MantineProvider>
    );

describe('FitmentCheck', () => {
    beforeEach(() => {
        mockedResolveVehicle.mockReturnValue(idleQuery);
        mockedResolveByVin.mockReturnValue(idleQuery);
        mockedCheckCompatibility.mockReturnValue(idleQuery);
    });

    it('renders heading, tabs and switches placeholder per tab', () => {
        renderFitment();
        expect(screen.getByText('Check if this fits my vehicle')).toBeInTheDocument();

        const input = screen.getByRole('textbox');
        expect(input).toHaveAttribute('placeholder', expect.stringContaining('Toyota'));

        fireEvent.click(screen.getByRole('tab', { name: 'Search by VIN' }));
        expect(screen.getByRole('textbox')).toHaveAttribute(
            'placeholder',
            expect.stringContaining('VIN')
        );
    });

    it('only enables the resolver query after submit', () => {
        renderFitment();
        expect(mockedResolveVehicle).toHaveBeenLastCalledWith('', false);

        fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Toyota Innova' } });
        fireEvent.click(screen.getByRole('button', { name: /check fitment/i }));
        expect(mockedResolveVehicle).toHaveBeenLastCalledWith('Toyota Innova', true);
    });

    it('shows a fits verdict when the resolved vehicle matches compatibility', () => {
        mockedResolveVehicle.mockReturnValue({
            data: {
                status: 'SUCCESS',
                vehicle: { maker_name: 'Toyota', model_series_name: 'Innova Hycross' },
            },
            isFetching: false,
            isError: false,
        });
        renderFitment();
        fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Toyota Innova 2022' } });
        fireEvent.click(screen.getByRole('button', { name: /check fitment/i }));

        expect(screen.getByRole('status')).toHaveTextContent(/Fits your/);
        expect(screen.getByRole('link', { name: /search parts for this vehicle/i })).toHaveAttribute(
            'href',
            '/search?q=Toyota%20Innova%202022&mode=semantic'
        );
    });

    it('shows a no-fit verdict when the vehicle does not match', () => {
        mockedResolveVehicle.mockReturnValue({
            data: { status: 'SUCCESS', vehicle: { maker_name: 'Ford', model_series_name: 'Focus' } },
            isFetching: false,
            isError: false,
        });
        renderFitment();
        fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Ford Focus' } });
        fireEvent.click(screen.getByRole('button', { name: /check fitment/i }));

        expect(screen.getByRole('status')).toHaveTextContent(/May not fit your/);
    });

    it('shows unknown verdict for unresolvable queries', () => {
        mockedResolveVehicle.mockReturnValue({
            data: { status: 'INCOMPLETE', missing: ['model'], message: 'Which model?' },
            isFetching: false,
            isError: false,
        });
        renderFitment();
        fireEvent.change(screen.getByRole('textbox'), { target: { value: 'gibberish' } });
        fireEvent.click(screen.getByRole('button', { name: /check fitment/i }));

        expect(screen.getByRole('status')).toHaveTextContent('Which model?');
    });

    it('pre-populates a verdict from handed-off vehicle context', () => {
        renderFitment({ makeName: 'Toyota', modelName: 'Innova Hycross' });
        expect(screen.getByRole('status')).toHaveTextContent(/Fits your Toyota Innova Hycross/);
    });

    // ── Pipeline verdicts (server check-compatibility) ────────────────────────

    const resolveSuccessWithIds = () => {
        mockedResolveVehicle.mockReturnValue({
            data: {
                status: 'SUCCESS',
                vehicle: {
                    maker_name: 'Hyundai',
                    model_series_name: 'Sonata',
                    variant_display: '2.4',
                    linkage_target_id: 129728,
                    linkage_target_type: 'P',
                },
            },
            isFetching: false,
            isError: false,
        });
    };

    const submitSmart = (text = 'Hyundai Sonata 2017') => {
        fireEvent.change(screen.getByRole('textbox'), { target: { value: text } });
        fireEvent.click(screen.getByRole('button', { name: /check fitment/i }));
    };

    it('prefers the pipeline compatible verdict over the fuzzy matcher', () => {
        resolveSuccessWithIds();
        mockedCheckCompatibility.mockReturnValue(pipelineVerdict('compatible'));
        renderFitment();
        submitSmart();

        // Fuzzy matching against COMPAT (Toyota) would say noFit — pipeline wins.
        expect(screen.getByRole('status')).toHaveTextContent(/Fits your Hyundai Sonata 2\.4/);
    });

    it('shows the estimated-fit message for a probable pipeline verdict', () => {
        resolveSuccessWithIds();
        mockedCheckCompatibility.mockReturnValue(
            pipelineVerdict('probable', 'Estimated fit — double-check details.'),
        );
        renderFitment();
        submitSmart();

        const status = screen.getByRole('status');
        expect(status).toHaveTextContent(/Fits your/);
        expect(status).toHaveTextContent(/Estimated fit/);
    });

    it('shows noFit for a not_compatible pipeline verdict', () => {
        resolveSuccessWithIds();
        mockedCheckCompatibility.mockReturnValue(pipelineVerdict('not_compatible'));
        renderFitment();
        submitSmart();

        expect(screen.getByRole('status')).toHaveTextContent(/May not fit your/);
    });

    it('shows the unknown-part message when the local matcher has nothing to add', () => {
        resolveSuccessWithIds();
        mockedCheckCompatibility.mockReturnValue(
            pipelineVerdict('unknown_part', "We couldn't identify this part number."),
        );
        render(
            <MantineProvider>
                {/* No compatibility data — the local matcher can't answer either. */}
                <FitmentCheck partNumber="P-100" compatibility={[]} vehicleContext={null} />
            </MantineProvider>,
        );
        submitSmart();

        expect(screen.getByRole('status')).toHaveTextContent(/part number/);
    });

    it('lets a definitive local verdict beat an indefinite pipeline unknown_part', () => {
        // Internal marketplace part numbers are unknown to TecDoc — the
        // product's own compatibility list still answers.
        mockedResolveVehicle.mockReturnValue({
            data: {
                status: 'SUCCESS',
                vehicle: {
                    maker_name: 'Toyota',
                    model_series_name: 'Innova Hycross',
                    linkage_target_id: 555,
                },
            },
            isFetching: false,
            isError: false,
        });
        mockedCheckCompatibility.mockReturnValue(
            pipelineVerdict('unknown_part', "We couldn't identify this part number."),
        );
        renderFitment();
        submitSmart('Toyota Innova');

        expect(screen.getByRole('status')).toHaveTextContent(/Fits your/);
    });

    it('falls back to the fuzzy matcher when the server reports fitment unavailable', () => {
        mockedResolveVehicle.mockReturnValue({
            data: {
                status: 'SUCCESS',
                vehicle: {
                    maker_name: 'Toyota',
                    model_series_name: 'Innova Hycross',
                    linkage_target_id: 555,
                },
            },
            isFetching: false,
            isError: false,
        });
        mockedCheckCompatibility.mockReturnValue({
            data: { fitmentAvailable: false, verdict: null },
            isFetching: false,
            isError: false,
        });
        renderFitment();
        submitSmart('Toyota Innova');

        // Degraded pipeline → local fuzzy match against COMPAT still verdicts.
        expect(screen.getByRole('status')).toHaveTextContent(/Fits your/);
    });

    it('sends the first VIN suggestion ids to the pipeline check', () => {
        mockedResolveByVin.mockReturnValue({
            data: {
                result: {
                    suggestions: [
                        { label: 'HYUNDAI SONATA VII', linkageTargetId: 129162, kTypeId: 129162 },
                    ],
                },
            },
            isFetching: false,
            isError: false,
        });
        mockedCheckCompatibility.mockReturnValue(pipelineVerdict('compatible'));
        renderFitment();

        fireEvent.click(screen.getByRole('tab', { name: 'Search by VIN' }));
        fireEvent.change(screen.getByRole('textbox'), { target: { value: 'KMHE341EBHA000000' } });
        fireEvent.click(screen.getByRole('button', { name: /check fitment/i }));

        expect(mockedCheckCompatibility).toHaveBeenLastCalledWith(
            'P-100',
            expect.objectContaining({ linkageTargetId: 129162 }),
            true,
        );
        expect(screen.getByRole('status')).toHaveTextContent(/Fits your/);
    });

    it('runs the pipeline check without a submit when the handoff context carries ids', () => {
        mockedCheckCompatibility.mockReturnValue(pipelineVerdict('compatible'));
        renderFitment({ makeName: 'Hyundai', modelName: 'Sonata', linkageTargetId: 129728 });

        expect(mockedCheckCompatibility).toHaveBeenLastCalledWith(
            'P-100',
            expect.objectContaining({ linkageTargetId: 129728 }),
            true,
        );
        expect(screen.getByRole('status')).toHaveTextContent(/Fits your Hyundai Sonata 2\.4/);
    });
});
