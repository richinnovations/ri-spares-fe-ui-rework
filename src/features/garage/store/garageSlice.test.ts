import reducer, {
  addGarageVehicle,
  deleteGarageVehicle,
  fetchGarage,
  resetGarage,
  verifyGarageVehicle,
  type GarageState,
} from './garageSlice';
import type { GarageVehicle } from '../types/garage.types';

const vehicle = (overrides: Partial<GarageVehicle> = {}): GarageVehicle => ({
  id: 'v-1',
  makerName: 'Hyundai',
  modelSeriesName: 'Sonata',
  variantDisplay: '2.4',
  year: 2018,
  vinNumber: 'KMHE241GXFA048574',
  fuelType: 'PETROL',
  ktypeId: 129728,
  linkageTargetId: 129728,
  linkageTargetType: 'P',
  imageUrl: null,
  verificationStatus: 'VIN_VERIFIED',
  verifiedAt: '2026-07-29T00:00:00.000Z',
  createdAt: '2026-07-29T00:00:00.000Z',
  ...overrides,
});

const initial = (): GarageState => reducer(undefined, { type: '@@INIT' });

describe('garageSlice', () => {
  it('starts idle and empty', () => {
    expect(initial()).toEqual({ items: [], status: 'idle', error: null });
  });

  it('fetchGarage pending -> loading, fulfilled -> ready with items', () => {
    let state = reducer(initial(), { type: fetchGarage.pending.type });
    expect(state.status).toBe('loading');

    state = reducer(state, {
      type: fetchGarage.fulfilled.type,
      payload: [vehicle()],
    });
    expect(state.status).toBe('ready');
    expect(state.items).toHaveLength(1);
  });

  it('fetchGarage rejected -> error with message', () => {
    const state = reducer(initial(), {
      type: fetchGarage.rejected.type,
      error: { message: 'boom' },
    });
    expect(state.status).toBe('error');
    expect(state.error).toBe('boom');
  });

  it('addGarageVehicle prepends the created vehicle', () => {
    const withOne = reducer(initial(), {
      type: fetchGarage.fulfilled.type,
      payload: [vehicle()],
    });
    const state = reducer(withOne, {
      type: addGarageVehicle.fulfilled.type,
      payload: vehicle({ id: 'v-2', verificationStatus: 'UNVERIFIED' }),
    });
    expect(state.items.map((v) => v.id)).toEqual(['v-2', 'v-1']);
  });

  it('deleteGarageVehicle removes by id', () => {
    const withOne = reducer(initial(), {
      type: fetchGarage.fulfilled.type,
      payload: [vehicle()],
    });
    const state = reducer(withOne, {
      type: deleteGarageVehicle.fulfilled.type,
      payload: 'v-1',
    });
    expect(state.items).toHaveLength(0);
  });

  it('verifyGarageVehicle replaces the re-stamped vehicle in place', () => {
    const withOne = reducer(initial(), {
      type: fetchGarage.fulfilled.type,
      payload: [vehicle({ verificationStatus: 'PENDING' })],
    });
    const state = reducer(withOne, {
      type: verifyGarageVehicle.fulfilled.type,
      payload: vehicle({ verificationStatus: 'VIN_VERIFIED' }),
    });
    expect(state.items[0].verificationStatus).toBe('VIN_VERIFIED');
  });

  it('resetGarage returns to the initial state (logout)', () => {
    const withOne = reducer(initial(), {
      type: fetchGarage.fulfilled.type,
      payload: [vehicle()],
    });
    expect(reducer(withOne, resetGarage())).toEqual(initial());
  });
});
