// Pipeline-verdict plumbing: canonical vehicle-ref builders from the resolver
// responses, and the server-verdict → FitmentVerdict mapping. The legacy fuzzy
// matcher keeps its own suite (fitment.utils.test.ts) as the degraded path.

import {
    vehicleRefFromParseResult,
    vehicleRefFromVinResponse,
    vehicleRefFromVehicleContext,
    verdictFromServer,
} from '../fitment.utils';
import type { ParseQueryResult, VehicleSelectorResponse } from '@/features/search/types/resolver.types';
import type { ServerFitmentVerdict, VehicleContext } from '../../types/product.types';

describe('vehicleRefFromParseResult', () => {
    it('extracts canonical ids and a label from a SUCCESS result', () => {
        const result = {
            status: 'SUCCESS',
            vehicle: {
                maker_name: 'Hyundai',
                model_series_name: 'Sonata',
                variant_display: '2.4',
                linkage_target_id: 129728,
                linkage_target_type: 'P',
                ktype_id: '129728',
            },
        } as ParseQueryResult;

        expect(vehicleRefFromParseResult(result)).toEqual({
            linkageTargetId: 129728,
            kTypeId: 129728,
            linkageTargetType: 'P',
            label: 'Hyundai Sonata 2.4',
        });
    });

    it('uses the first id-carrying candidate for SELECT_VARIANT with a closest-of note', () => {
        const result = {
            status: 'SELECT_VARIANT',
            vehicle: { maker_name: 'BMW', model_series_name: '3 Series' },
            candidates: [
                { variant_display: '315', linkage_target_id: null },
                { variant_display: '316', linkage_target_id: 111, maker_name: 'BMW', model_series_name: '3 Series' },
                { variant_display: '318', linkage_target_id: 222 },
            ],
        } as unknown as ParseQueryResult;

        const ref = vehicleRefFromParseResult(result);
        expect(ref).toMatchObject({
            linkageTargetId: 111,
            label: 'BMW 3 Series 316',
            note: expect.stringContaining('3'),
        });
    });

    it('returns null for INCOMPLETE / ERROR / id-less results', () => {
        expect(
            vehicleRefFromParseResult({ status: 'INCOMPLETE', missing: [] } as unknown as ParseQueryResult),
        ).toBeNull();
        expect(
            vehicleRefFromParseResult({
                status: 'SUCCESS',
                vehicle: { maker_name: 'Tata' },
            } as ParseQueryResult),
        ).toBeNull();
    });
});

describe('vehicleRefFromVinResponse', () => {
    it('uses the first suggestion carrying canonical ids', () => {
        const response = {
            result: {
                suggestions: [
                    { label: 'HYUNDAI SONATA VII (LF) 2.4 (2017)', linkageTargetId: 129162, kTypeId: 129162 },
                    { label: 'Other', linkageTargetId: 999 },
                ],
            },
        } as VehicleSelectorResponse;

        expect(vehicleRefFromVinResponse(response)).toEqual({
            linkageTargetId: 129162,
            kTypeId: 129162,
            linkageTargetType: 'P',
            label: 'HYUNDAI SONATA VII (LF) 2.4 (2017)',
        });
    });

    it('returns null when there are no id-carrying suggestions', () => {
        expect(vehicleRefFromVinResponse({ result: { suggestions: [] } })).toBeNull();
        expect(
            vehicleRefFromVinResponse({ result: { suggestions: [{ label: 'x' }] } } as VehicleSelectorResponse),
        ).toBeNull();
    });
});

describe('vehicleRefFromVehicleContext', () => {
    it('builds a ref when the handoff context carries canonical ids', () => {
        const vc: VehicleContext = {
            makeName: 'Hyundai',
            modelName: 'Sonata',
            linkageTargetId: 129728,
        };
        expect(vehicleRefFromVehicleContext(vc)).toEqual({
            linkageTargetId: 129728,
            kTypeId: undefined,
            linkageTargetType: 'P',
            label: 'Hyundai Sonata',
        });
    });

    it('returns null without canonical ids (fuzzy path keeps ownership)', () => {
        expect(vehicleRefFromVehicleContext({ makeName: 'Toyota' })).toBeNull();
        expect(vehicleRefFromVehicleContext(null)).toBeNull();
    });
});

describe('verdictFromServer', () => {
    const base: ServerFitmentVerdict = {
        fitmentAvailable: true,
        verdict: {
            status: 'compatible',
            confidence: 95,
            message: 'This part is listed for the selected vehicle.',
            part: { partNumber: '1004430', brandName: 'FEBI', partName: 'Link Rod', genericArticleId: 3229 },
            vehicle: {
                linkageTargetId: 129728,
                makeName: 'Hyundai',
                modelName: 'Sonata',
                variantName: '2.4',
                yearFrom: 2014,
                yearTo: null,
            },
        },
    };

    const withStatus = (status: string, message: string | null = null): ServerFitmentVerdict => ({
        fitmentAvailable: true,
        verdict: { ...base.verdict!, status: status as never, message },
    });

    it('maps compatible to a fits verdict labelled from the server vehicle', () => {
        expect(verdictFromServer(base, 'fallback')).toEqual({
            status: 'fits',
            vehicleLabel: 'Hyundai Sonata 2.4',
            message: undefined,
            confidence: 95,
            source: 'pipeline',
        });
    });

    it('maps probable to fits and keeps the estimated-fit message', () => {
        const out = verdictFromServer(withStatus('probable', 'Estimated fit — check details.'), 'x');
        expect(out).toMatchObject({
            status: 'fits',
            message: 'Estimated fit — check details.',
            source: 'pipeline',
        });
    });

    it('maps not_compatible to noFit', () => {
        expect(verdictFromServer(withStatus('not_compatible'), 'x')).toMatchObject({ status: 'noFit' });
    });

    it('maps unknown_part / unknown_vehicle to unknown with a message', () => {
        const part = verdictFromServer(withStatus('unknown_part', 'We couldn\'t identify this part number.'), 'x');
        expect(part).toMatchObject({ status: 'unknown', message: expect.stringContaining('part number') });
        expect(verdictFromServer(withStatus('unknown_vehicle'), 'x')).toMatchObject({ status: 'unknown' });
    });

    it('falls back to the provided label when the server vehicle is absent', () => {
        const noVehicle: ServerFitmentVerdict = {
            fitmentAvailable: true,
            verdict: { ...base.verdict!, vehicle: null },
        };
        expect(verdictFromServer(noVehicle, 'Hyundai Sonata 2017')).toMatchObject({
            vehicleLabel: 'Hyundai Sonata 2017',
        });
    });

    it('returns null when fitment is unavailable (degraded server)', () => {
        expect(verdictFromServer({ fitmentAvailable: false, verdict: null }, 'x')).toBeNull();
    });
});
