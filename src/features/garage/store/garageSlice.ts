// Garage Redux slice — the single source of truth for the user's vehicles.
// Consumed by the account Garage tab, the navbar garage dropdown and the
// Orders "filter by garage" select, so each surface stops fetching on its own.

import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { isAxiosError } from 'axios';
import { garageService } from '../services/garageService';
import type { CreateVehiclePayload, GarageVehicle } from '../types/garage.types';

/** Typed rejection for the add flow so the UI can branch on HTTP status
 *  (409 duplicate vs 400 invalid) instead of sniffing message strings. */
export interface GarageApiError {
  status: number | null;
  message: string;
}

export type GarageStatus = 'idle' | 'loading' | 'ready' | 'error';

export interface GarageState {
  items: GarageVehicle[];
  status: GarageStatus;
  error: string | null;
}

const initialState: GarageState = {
  items: [],
  status: 'idle',
  error: null,
};

// Thunk rejections arrive as SerializedError (a plain object), never an Error.
const messageOf = (err: unknown, fallback: string): string => {
  if (err && typeof err === 'object' && 'message' in err) {
    const message = (err as { message?: unknown }).message;
    if (typeof message === 'string' && message) return message;
  }
  return fallback;
};

export const fetchGarage = createAsyncThunk<GarageVehicle[]>(
  'garage/fetch',
  () => garageService.getVehicles(),
);

export const addGarageVehicle = createAsyncThunk<
  GarageVehicle,
  CreateVehiclePayload,
  { rejectValue: GarageApiError }
>('garage/add', async (payload, { rejectWithValue }) => {
  try {
    return await garageService.addVehicle(payload);
  } catch (err) {
    if (isAxiosError(err)) {
      const body = err.response?.data as { message?: string } | undefined;
      return rejectWithValue({
        status: err.response?.status ?? null,
        message: body?.message || err.message,
      });
    }
    throw err;
  }
});

export const deleteGarageVehicle = createAsyncThunk<string, string>(
  'garage/delete',
  async (id) => {
    await garageService.deleteVehicle(id);
    return id;
  },
);

export const verifyGarageVehicle = createAsyncThunk<GarageVehicle, string>(
  'garage/verify',
  (id) => garageService.verifyVehicle(id),
);

const garageSlice = createSlice({
  name: 'garage',
  initialState,
  reducers: {
    /** Logout / session switch: drop another user's vehicles immediately. */
    resetGarage: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchGarage.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchGarage.fulfilled, (state, action) => {
        state.items = action.payload;
        state.status = 'ready';
      })
      .addCase(fetchGarage.rejected, (state, action) => {
        state.status = 'error';
        state.error = messageOf(action.error, 'Could not load your garage.');
      })
      .addCase(addGarageVehicle.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
        state.status = 'ready';
      })
      .addCase(deleteGarageVehicle.fulfilled, (state, action) => {
        state.items = state.items.filter((v) => v.id !== action.payload);
      })
      .addCase(verifyGarageVehicle.fulfilled, (state, action) => {
        const idx = state.items.findIndex((v) => v.id === action.payload.id);
        if (idx >= 0) state.items[idx] = action.payload;
      });
  },
});

export const { resetGarage } = garageSlice.actions;

export const selectGarageVehicles = (state: { garage: GarageState }) => state.garage.items;
export const selectGarageStatus = (state: { garage: GarageState }) => state.garage.status;
export const selectGarageError = (state: { garage: GarageState }) => state.garage.error;

export default garageSlice.reducer;
