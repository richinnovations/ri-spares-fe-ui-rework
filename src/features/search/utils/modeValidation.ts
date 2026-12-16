// Submit-time validation for EXPLICITLY pinned search modes. Auto-detected
// modes never block: auto-detection only enters VIN/PART when the format
// already matches, so pinning is the one signal that the user's intent and
// their input can disagree. Pure functions — unit-tested in isolation.

import { UI_TEXT } from '@/features/shared/config/textConstants';
import type { SearchModeId } from '@/features/shared/config/searchModes';
import { hasPartNumberToken, isPartNumberLike, isValidVIN } from './intentAnalyzer';

const COPY = UI_TEXT.search.validation;

export type ModeValidationReason = 'VIN_LENGTH' | 'VIN_CHARS' | 'VIN_FORMAT' | 'PART_FORMAT';

export interface ModeValidationFailure {
  valid: false;
  reason: ModeValidationReason;
  message: string;
}

export type ModeValidationResult = { valid: true } | ModeValidationFailure;

export interface ValidatePinnedModeArgs {
  mode: SearchModeId;
  /** True only when the user explicitly selected the mode (dropdown / chip). */
  pinned: boolean;
  value: string;
}

export const VIN_LENGTH = 17;
/** Ghost character for untyped plate positions. */
export const VIN_PLATE_MASK_CHAR = '·';

const fail = (reason: ModeValidationReason, message: string): ModeValidationFailure => ({
  valid: false,
  reason,
  message,
});

/** Whitespace-stripped, uppercased VIN candidate (users paste with spaces). */
const cleanVin = (value: string): string => value.replace(/\s+/g, '').toUpperCase();

export function validatePinnedMode({ mode, pinned, value }: ValidatePinnedModeArgs): ModeValidationResult {
  if (!pinned) return { valid: true };

  if (mode === 'VIN') {
    const vin = cleanVin(value);
    // Character check first: "brake pads" should read as wrong ALPHABET, not
    // wrong length. I/O/Q are never legal anywhere in a VIN.
    if (!/^[A-Z0-9]*$/.test(vin) || /[IOQ]/.test(vin)) {
      return fail('VIN_CHARS', COPY.vinChars);
    }
    if (vin.length !== VIN_LENGTH) {
      return fail('VIN_LENGTH', COPY.vinLength.replace('{count}', String(vin.length)));
    }
    if (!isValidVIN(vin)) {
      return fail('VIN_FORMAT', COPY.vinFormat);
    }
    return { valid: true };
  }

  if (mode === 'PART') {
    // Spaced numeric part numbers ("0 001 107 405", Bosch style) have no
    // single qualifying token — collapse digits-only values before testing.
    const digitsOnly = /^[\d\s-]+$/.test(value.trim());
    const candidate = digitsOnly ? value.replace(/\s+/g, '') : value;
    if (!isPartNumberLike(value) || !hasPartNumberToken(candidate)) {
      return fail('PART_FORMAT', COPY.partFormat);
    }
    return { valid: true };
  }

  return { valid: true };
}

export interface VinPlate {
  /** WMI(3) / VDS(6) / VIS(8), typed chars first, ghost-padded with `·`. */
  groups: [string, string, string];
  /** Non-whitespace characters typed so far (may exceed 17). */
  typedCount: number;
  /** True when more than 17 characters were typed. */
  overflow: boolean;
}

/** Plate-hint model for the VIN input: grouped 17-char mask + progress. */
export function vinPlateGroups(value: string): VinPlate {
  const vin = cleanVin(value);
  const padded = (vin.slice(0, VIN_LENGTH) + VIN_PLATE_MASK_CHAR.repeat(VIN_LENGTH)).slice(0, VIN_LENGTH);
  return {
    groups: [padded.slice(0, 3), padded.slice(3, 9), padded.slice(9, 17)],
    typedCount: vin.length,
    overflow: vin.length > VIN_LENGTH,
  };
}
