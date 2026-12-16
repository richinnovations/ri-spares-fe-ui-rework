import * as r from '@/features/shared/validation/rules';
import type { Rule } from '@/features/shared/validation/rules';

export type DeliveryField =
  | 'firstName' | 'lastName' | 'country' | 'addressLine1'
  | 'city' | 'state' | 'zipCode' | 'email' | 'phone';

export const deliveryRules: Partial<Record<DeliveryField, Rule[]>> = {
  firstName: [r.required('First name is required')],
  lastName: [r.required('Last name is required')],
  country: [r.required('Select a country')],
  addressLine1: [r.required('Street address is required')],
  city: [r.required('Town / City is required')],
  state: [r.required('Select a state')],
  zipCode: [
    r.required('ZIP code is required'),
    r.pattern(/^[A-Za-z0-9\s-]{3,10}$/, 'Enter a valid ZIP / postal code'),
  ],
  email: [r.required('Email is required'), r.email('Enter a valid email address')],
  // phone is optional — validate format only if present
  phone: [r.pattern(/^[+]?[\d\s()-]{7,15}$/, 'Enter a valid phone number')],
};