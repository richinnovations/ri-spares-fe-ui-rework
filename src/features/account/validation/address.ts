// features/account/validation/address.ts  (or features/shared/validation/address.ts)
import * as r from '@/features/shared/validation/rules';
import type { Rule } from '@/features/shared/validation/rules';

export const addressRules: Record<string, Rule[]> = {
  fullName: [r.required('Full name is required'), r.minLength(2, 'Enter the full name')],
  addressLine1: [r.required('Street address is required')],
  city: [r.required('City is required')],
  state: [r.required('State is required')],
  postalCode: [
    r.required('Postal code is required'),
    r.pattern(/^[A-Za-z0-9\s-]{3,10}$/, 'Enter a valid postal code'),
  ],
  country: [r.required('Country is required')],
  phone: [
    r.required('Phone number is required'),
    r.pattern(/^[+]?[\d\s()-]{7,15}$/, 'Enter a valid phone number'),
  ],
};