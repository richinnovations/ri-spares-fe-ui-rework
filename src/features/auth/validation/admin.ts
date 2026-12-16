import * as r from '@/features/shared/validation/rules';
import type { Rule } from '@/features/shared/validation/rules';

export type AdminLoginField = 'email' | 'password';

export const adminLoginRules: Record<AdminLoginField, Rule[]> = {
  email: [r.required('Email is required'), r.email('Enter a valid email address')],
  password: [r.required('Password is required')],
};