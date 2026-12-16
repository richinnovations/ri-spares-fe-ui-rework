import { act, renderHook } from '@testing-library/react';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import type { ReactNode } from 'react';
import garageReducer from '../../store/garageSlice';
import { garageService } from '../../services/garageService';
import { useAddVehicleFlow } from './useAddVehicleFlow';
import type { GarageVehicle } from '../../types/garage.types';
import type { VinSuggestion } from '@/features/search/types/resolver.types';

jest.mock('../../services/garageService');
jest.mock('@mantine/notifications', () => ({ notifications: { show: jest.fn() } }));

const mockedService = garageService as jest.Mocked<typeof garageService>;

const SEEDED_VIN = 'KMHE241GXFA048574';

const suggestion: VinSuggestion = {
  candidateId: '1',
  label: 'HYUNDAI | SONATA VII (LF) | 2.4 | 2017-2019',
  kTypeId: 129162,
  linkageTargetId: 129162,
  linkageTargetType: 'P',
  makeName: 'HYUNDAI',
  modelSeriesName: 'SONATA VII (LF)',
  variantName: '2.4',
  yearFrom: 2017,
  yearTo: 2019,
};

const created: GarageVehicle = {
  id: 'v-1',
  makerName: 'HYUNDAI',
  modelSeriesName: 'SONATA VII (LF)',
  variantDisplay: '2.4',
  year: 2017,
  vinNumber: SEEDED_VIN,
  fuelType: null,
  ktypeId: 129162,
  linkageTargetId: 129162,
  linkageTargetType: 'P',
  imageUrl: null,
  verificationStatus: 'VIN_VERIFIED',
  verifiedAt: null,
  createdAt: '2026-07-29T00:00:00.000Z',
};

function wrapper({ children }: { children: ReactNode }) {
  const store = configureStore({ reducer: { garage: garageReducer } });
  return <Provider store={store}>{children}</Provider>;
}

describe('useAddVehicleFlow', () => {
  const onClose = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('starts on the method step and routes to each entry path', () => {
    const { result } = renderHook(() => useAddVehicleFlow(onClose), { wrapper });
    expect(result.current.step).toBe('method');

    act(() => result.current.chooseVin());
    expect(result.current.step).toBe('vin');

    act(() => result.current.back());
    act(() => result.current.chooseResolve());
    expect(result.current.step).toBe('resolve');

    act(() => result.current.back());
    act(() => result.current.chooseManual());
    expect(result.current.step).toBe('manual');
  });

  it('a VIN pick carries full TecDoc identity + entryMethod VIN to confirm', () => {
    const { result } = renderHook(() => useAddVehicleFlow(onClose), { wrapper });

    act(() => result.current.pickVinSuggestion(suggestion, SEEDED_VIN));

    expect(result.current.step).toBe('confirm');
    expect(result.current.pending).toMatchObject({
      makerName: 'HYUNDAI',
      ktypeId: 129162,
      linkageTargetId: 129162,
      vinNumber: SEEDED_VIN,
      year: 2017,
      entryMethod: 'VIN',
    });
  });

  it('manual submit keeps the carried VIN and entryMethod MANUAL', () => {
    const { result } = renderHook(() => useAddVehicleFlow(onClose), { wrapper });

    act(() => result.current.setCarriedVin(SEEDED_VIN));
    act(() =>
      result.current.submitManual({
        makerName: 'Hyundai',
        modelSeriesName: 'Sonata',
        variantDisplay: '',
        year: '2017',
        vinNumber: '',
      }),
    );

    expect(result.current.pending).toMatchObject({
      makerName: 'Hyundai',
      modelSeriesName: 'Sonata',
      year: 2017,
      vinNumber: SEEDED_VIN,
      entryMethod: 'MANUAL',
    });
    expect(result.current.pending?.ktypeId).toBeUndefined();
  });

  it('save posts the payload, then closes and resets', async () => {
    mockedService.addVehicle.mockResolvedValue(created);
    const { result } = renderHook(() => useAddVehicleFlow(onClose), { wrapper });

    act(() => result.current.pickVinSuggestion(suggestion, SEEDED_VIN));
    await act(() => result.current.save());

    expect(mockedService.addVehicle).toHaveBeenCalledWith(
      expect.objectContaining({
        makerName: 'HYUNDAI',
        year: 2017,
        vinNumber: SEEDED_VIN,
        ktypeId: 129162,
        entryMethod: 'VIN',
      }),
    );
    expect(onClose).toHaveBeenCalled();
    expect(result.current.step).toBe('method');
  });

  it('a 409 surfaces the duplicate-VIN copy and keeps the modal open', async () => {
    const axiosError = Object.assign(new Error('Conflict'), {
      isAxiosError: true,
      response: { status: 409, data: { message: 'This VIN is already in your garage.' } },
    });
    mockedService.addVehicle.mockRejectedValue(axiosError);
    const { result } = renderHook(() => useAddVehicleFlow(onClose), { wrapper });

    act(() => result.current.pickVinSuggestion(suggestion, SEEDED_VIN));
    await act(() => result.current.save());

    expect(result.current.saveError).toBe('This VIN is already in your garage.');
    expect(onClose).not.toHaveBeenCalled();
    expect(result.current.step).toBe('confirm');
  });

  it('save is a no-op while the year is missing', async () => {
    const { result } = renderHook(() => useAddVehicleFlow(onClose), { wrapper });

    act(() =>
      result.current.submitManual({
        makerName: 'Hyundai',
        modelSeriesName: 'Sonata',
        variantDisplay: '',
        year: '',
        vinNumber: '',
      }),
    );
    await act(() => result.current.save());

    expect(mockedService.addVehicle).not.toHaveBeenCalled();
  });
});
