// src/features/auth/validation/customer.ts
import * as r from '@/features/shared/validation/rules';

export const customerLoginRules = {
  email: [r.required('Email is required'), r.email('Enter a valid email address')],
  // Presence only. Enforcing the policy on a login form just advertises it.
  password: [r.required('Password is required')],
};

export const customerRegisterRules = {
  fullName: [
    r.required('Full name is required'),
    r.minLength(2, 'Enter your full name'),
    r.maxLength(80, 'Name is too long'),
  ],
  email: [r.required('Email is required'), r.email('Enter a valid email address')],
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