import {
    evaluateFitment,
    candidatesFromParseResult,
    candidatesFromVinResponse,
    candidateFromVehicleContext,
} from '../fitment.utils';
import type { CompatibilityEntry, FitmentCandidate } from '../../types/product.types';
import type { ParseQueryResult, VehicleSelectorResponse } from '@/features/search/types/resolver.types';

const COMPAT: CompatibilityEntry[] = [
    { manufacturerName: 'Toyota', modelName: 'Innova Hycross', yearStart: 2019, yearEnd: 2024 },
    { manufacturerName: 'Honda', modelName: 'City' },
    { brand: 'Kia' },
];

describe('evaluateFitment', () => {
    it('fits on make-only candidate when entry has no model constraint conflict', () => {
        const verdict = evaluateFitment([{ make: 'Kia', label: 'Kia' }], COMPAT);
        expect(verdict.status).toBe('fits');
        expect(verdict.vehicleLabel).toBe('Kia');
    });

    it('fits on make+model match, case- and substring-tolerant', () => {
        const verdict = evaluateFitment(
            [{ make: 'TOYOTA MOTOR', model: 'innova hycross', label: 'Toyota Innova' }],
            COMPAT,
        );
        expect(verdict.status).toBe('fits');
    });

    it('rejects when model conflicts', () => {
        const verdict = evaluateFitment([{ make: 'Honda', model: 'Civic' }], COMPAT);
        expect(verdict.status).toBe('noFit');
    });

    it('applies year overlap only when both sides have years', () => {
        const fitsInRange = evaluateFitment(
            [{ make: 'Toyota', model: 'Innova Hycross', yearFrom: 2020, yearTo: 2021 }],
            COMPAT,
        );
        expect(fitsInRange.status).toBe('fits');

        const outOfRange = evaluateFitment(
            [{ make: 'Toyota', model: 'Innova Hycross', yearFrom: 2010, yearTo: 2012 }],
            COMPAT,
        );
        expect(outOfRange.status).toBe('noFit');

        const noCandidateYears = evaluateFitment(
            [{ make: 'Toyota', model: 'Innova Hycross' }],
            COMPAT,
        );
        expect(noCandidateYears.status).toBe('fits');
    });

    it('fits when ANY of several candidates matches (VIN suggestions)', () => {
        const candidates: FitmentCandidate[] = [
            { make: 'Ford', model: 'Focus', label: 'Ford Focus' },
            { make: 'Honda', model: 'City', label: 'Honda City' },
        ];
        const verdict = evaluateFitment(candidates, COMPAT);
        expect(verdict.status).toBe('fits');
        expect(verdict.vehicleLabel).toBe('Honda City');
    });

    it('returns unknown with no candidates or no compatibility data', () => {
        expect(evaluateFitment([], COMPAT).status).toBe('unknown');
        expect(evaluateFitment([{ make: 'Toyota' }], []).status).toBe('unknown');
    });
});

describe('candidatesFromParseResult', () => {
    it('maps SUCCESS to a single candidate with variant label', () => {
        const result: ParseQueryResult = {
            status: 'SUCCESS',
            vehicle: { maker_name: 'Audi', model_series_name: 'A4', variant_display: 'Audi A4 2.0 TDI' },
        };
        const { candidates } = candidatesFromParseResult(result);
        expect(candidates).toEqual([
            { make: 'Audi', model: 'A4', label: 'Audi A4 2.0 TDI' },
        ]);
    });

    it('maps SELECT_VARIANT candidates and falls back to the partial vehicle', () => {
        const result: ParseQueryResult = {
            status: 'SELECT_VARIANT',
            vehicle: { maker_name: 'Audi', model_series_name: 'A4' },
            candidates: [{ variant_display: 'A4 Avant' }],
        };
        const { candidates } = candidatesFromParseResult(result);
        expect(candidates[0]).toMatchObject({ make: 'Audi', model: 'A4', label: 'A4 Avant' });
    });

    it('maps INCOMPLETE/ERROR to no candidates with the message', () => {
        const result: ParseQueryResult = { status: 'INCOMPLETE', missing: ['model'], message: 'Need more' };
        const { candidates, message } = candidatesFromParseResult(result);
        expect(candidates).toHaveLength(0);
        expect(message).toBe('Need more');
    });
});

describe('candidatesFromVinResponse', () => {
    it('maps suggestions with year bounds', () => {
        const response: VehicleSelectorResponse = {
            result: {
                suggestions: [
                    { label: 'Audi A4 B8', makeName: 'Audi', modelSeriesName: 'A4', yearFrom: 2008, yearTo: 2015 },
                ],
            },
        };
        const { candidates } = candidatesFromVinResponse(response);
        expect(candidates).toEqual([
            { make: 'Audi', model: 'A4', yearFrom: 2008, yearTo: 2015, label: 'Audi A4 B8' },
        ]);
    });
});

describe('candidateFromVehicleContext', () => {
    it('builds a labelled candidate from handoff context', () => {
        const candidate = candidateFromVehicleContext({
            makeName: 'Toyota',
            modelName: 'Innova Hycross',
            yearFrom: '2022',
        });
        expect(candidate).toEqual({
            make: 'Toyota',
            model: 'Innova Hycross',
            yearFrom: 2022,
            label: 'Toyota Innova Hycross 2022',
        });
    });
});
