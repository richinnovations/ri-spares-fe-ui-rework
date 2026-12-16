// src/features/shared/validation/rules.ts

import { isValidVIN } from '@/features/shared/utils/vin';

export type Rule = (value: string, all: Record<string, string>) => string | null;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Every rule except `required`/`checked` skips empty input, so a blank field
 *  reports "required" once instead of stacking format complaints on top. */
const skipEmpty =
  (fn: Rule): Rule =>
  (value, all) =>
    value.trim() === '' ? null : fn(value, all);

export const required =
  (message: string): Rule =>
  (value) =>
    value.trim() === '' ? message : null;

export const email = (message: string): Rule =>
  skipEmpty((value) => (EMAIL_RE.test(value.trim()) ? null : message));

export const minLength = (n: number, message: string): Rule =>
  skipEmpty((value) => (value.length >= n ? null : message));

export const maxLength = (n: number, message: string): Rule =>
  skipEmpty((value) => (value.length <= n ? null : message));

export const pattern = (re: RegExp, message: string): Rule =>
  skipEmpty((value) => (re.test(value) ? null : message));

export const matches =
  (otherField: string, message: string): Rule =>
  (value, all) =>
    value === (all[otherField] ?? '') ? null : message;

/** Optional-VIN rule: empty passes; anything typed must be a valid ISO 3779
 *  VIN (same validator as hero search and the server — see shared/utils/vin). */
export const vin = (message: string): Rule =>
  skipEmpty((value) => (isValidVIN(value) ? null : message));

/** Unchecked boxes are absent from FormData, so the value arrives as ''. */
export const checked =
  (message: string): Rule =>
  (value) =>
    value ? null : message;

export function validateForm<K extends string>(
  values: Record<string, string>,
  rules: Record<K, Rule[]>,
): Partial<Record<K, string>> {
  const errors: Partial<Record<K, string>> = {};
  for (const field of Object.keys(rules) as K[]) {
    for (const rule of rules[field]) {
      const message = rule(values[field] ?? '', values);
      if (message) {
        errors[field] = message;
        break;
      }
    }
  }
  return errors;
}