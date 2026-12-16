// src/lib/api/response.ts
//
// Single definition of the ApiResponse<T> unwrap helper. partlogiq-server wraps every
// payload as { success, message, data }; services use this to peel it and surface a clean
// error when the backend reports failure. (Replaces the copies previously duplicated in
// each src/lib/api/*Api.ts client.)

import type { AxiosResponse } from 'axios';
import type { ApiResponse } from './types';
import { ApiError } from './errors';

/**
 * Unwrap a server ApiResponse<T> to its `data`, throwing an ApiError on `success: false`
 * or missing data. Returns `NonNullable<T>` since a null/undefined payload throws — this
 * also absorbs feature `ApiResponse` variants that type `data` as `T | null`.
 */
export function unwrap<T>(res: AxiosResponse<ApiResponse<T>>): NonNullable<T> {
  const { success, message, data } = res.data;
  if (!success || data === null || data === undefined) {
    throw new ApiError(message || 'Request failed', { status: res.status });
  }
  return data as NonNullable<T>;
}
