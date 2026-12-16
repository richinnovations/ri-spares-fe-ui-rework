import { render, screen, fireEvent } from '@testing-library/react';
import SearchRefinementModal from './SearchRefinementModal';
import type { SearchClarification, VehicleCandidate } from '../types/searchTypes';

// The modal reads clarification/candidates from Redux; feed it a canned state.
const mockState = {
    search: {
        query: 'brake pads for a golf',
        originalQuery: 'brake pads for a golf',
        clarification: null as SearchClarification | null,
        vehicleCandidates: [] as VehicleCandidate[],
    },
};

jest.mock('@/store/hooks', () => ({
    useAppSelector: (selector: (s: typeof mockState) => unknown) => selector(mockState),
    useAppDispatch: () => jest.fn(),
}));

const CANDIDATE: VehicleCandidate = {
    linkageTargetId: 100,
    linkageTargetType: 'P',
    ktypeId: 100,
    variantDisplay: '2.0 GTI',
    yearFrom: 2013,
    yearTo: 2019,
    facets: {
        fuel: 'Petrol',
        body: 'Hatchback',
        power: '220-230 HP',
        cc: 1984,
        engineLiters: '2.0',
        drive: null,
    },
    makerId: 5,
    makerName: 'VW',
    modelSeriesId: 7,
    modelSeriesName: 'GOLF VII',
};

describe('SearchRefinementModal', () => {
    const onClose = jest.fn();
    const onRefine = jest.fn();

    beforeEach(() => {
        jest.clearAllMocks();
        mockState.search.clarification = null;
        mockState.search.vehicleCandidates = [];
    });

    it('renders the backend clarification message and candidate cards', () => {
        mockState.search.clarification = {
            message: 'Which version of the VW GOLF VII?',
            requiredFields: [{ field: 'variant', label: 'Vehicle variant', examples: ['2.0 GTI'] }],
            suggestions: [],
        };
        mockState.search.vehicleCandidates = [CANDIDATE];

        render(<SearchRefinementModal isOpen onClose={onClose} onRefine={onRefine} />);

        expect(screen.getByText('Which version of the VW GOLF VII?')).toBeInTheDocument();
        expect(screen.getByText('2.0 GTI')).toBeInTheDocument();
        expect(screen.getByText('VW GOLF VII')).toBeInTheDocument();
        expect(screen.getByText('2013–2019')).toBeInTheDocument();
    });

    it('picking a candidate refines the query with its discriminator', () => {
        mockState.search.vehicleCandidates = [CANDIDATE];

        render(<SearchRefinementModal isOpen onClose={onClose} onRefine={onRefine} />);
        fireEvent.click(screen.getByText('2.0 GTI'));

        expect(onRefine).toHaveBeenCalledWith('brake pads for a golf VW GOLF VII 2.0 GTI 2.0 2013–2019');
    });

    it('renders suggestion chips when there are no candidates and picks one', () => {
        mockState.search.clarification = {
            message: 'Which make/manufacturer is your vehicle?',
            requiredFields: [{ field: 'make', label: 'Vehicle make', examples: ['VW'] }],
            suggestions: ['VW', 'BMW'],
        };

        render(<SearchRefinementModal isOpen onClose={onClose} onRefine={onRefine} />);
        fireEvent.click(screen.getByText('BMW'));

        expect(onRefine).toHaveBeenCalledWith('brake pads for a golf BMW');
    });

    it('submits typed free-text refinement', () => {
        render(<SearchRefinementModal isOpen onClose={onClose} onRefine={onRefine} />);

        const input = screen.getByLabelText('Add more vehicle details');
        fireEvent.change(input, { target: { value: '1.6 TDI 2015' } });
        fireEvent.keyDown(input, { key: 'Enter' });

        expect(onRefine).toHaveBeenCalledWith('brake pads for a golf 1.6 TDI 2015');
    });

    it('VIN flow: onPickVehicle settles the candidate instead of text-refining', () => {
        mockState.search.vehicleCandidates = [CANDIDATE];
        const onPickVehicle = jest.fn();

        render(
            <SearchRefinementModal
                isOpen
                onClose={onClose}
                onRefine={onRefine}
                onPickVehicle={onPickVehicle}
            />,
        );
        fireEvent.click(screen.getByText('2.0 GTI'));

        expect(onPickVehicle).toHaveBeenCalledWith(CANDIDATE);
        expect(onRefine).not.toHaveBeenCalled();
    });

    it('falls back to text refinement when a candidate has no TecDoc ids', () => {
        mockState.search.vehicleCandidates = [
            { ...CANDIDATE, ktypeId: null, linkageTargetId: null },
        ];
        const onPickVehicle = jest.fn();

        render(
            <SearchRefinementModal
                isOpen
                onClose={onClose}
                onRefine={onRefine}
                onPickVehicle={onPickVehicle}
            />,
        );
        fireEvent.click(screen.getByText('2.0 GTI'));

        expect(onPickVehicle).not.toHaveBeenCalled();
        expect(onRefine).toHaveBeenCalled();
    });

    it('handles the close button', () => {
        render(<SearchRefinementModal isOpen onClose={onClose} onRefine={onRefine} />);
        fireEvent.click(screen.getByRole('button', { name: /Close refinement/i }));
        expect(onClose).toHaveBeenCalled();
    });

    it('renders nothing when closed', () => {
        const { container } = render(
            <SearchRefinementModal isOpen={false} onClose={onClose} onRefine={onRefine} />,
        );
        expect(container).toBeEmptyDOMElement();
    });
});
