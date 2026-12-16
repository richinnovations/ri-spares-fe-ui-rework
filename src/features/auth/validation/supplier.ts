// src/features/auth/validation/supplier.ts
import * as r from '@/features/shared/validation/rules';
import type { Rule } from '@/features/shared/validation/rules';

export type SupplierLoginField = 'email' | 'password';
export type SupplierRegisterField =
  | 'businessName'
  | 'email'
  | 'phone'
  | 'password'
  | 'confirmPassword'
  | 'agreeTerms';

export const supplierLoginRules: Record<SupplierLoginField, Rule[]> = {
  email: [r.required('Email is required'), r.email('Enter a valid email address')],
  password: [r.required('Password is required')],
};

export const supplierRegisterRules: Record<SupplierRegisterField, Rule[]> = {
  businessName: [
    r.required('Business name is required'),
    r.minLength(2, 'Enter your business name'),
    r.maxLength(120, 'Business name is too long'),
  ],
  email: [r.required('Email is required'), r.email('Enter a valid email address')],
  phone: [
    r.required('Phone number is required'),
    r.pattern(/^[+]?[\d\s-]{7,15}$/, 'Enter a valid phone number'),
  ],
  password: [
    r.required('Password is required'),
    r.minLength(8, 'Password must be at least 8 characters'),
    r.pattern(/[a-z]/, 'Include at least one lowercase letter'),
    r.pattern(/[A-Z]/, 'Include at least one uppercase letter'),
    r.pattern(/[0-9]/, 'Include at least one number'),
    r.pattern(/[^A-Za-z0-9]/, 'Include at least one special character'),
  ],
  confirmPassword: [
    r.required('Confirm your password'),
    r.matches('password', 'Passwords do not match'),
  ],
  agreeTerms: [r.checked('You must agree to the Terms & Conditions')],
};