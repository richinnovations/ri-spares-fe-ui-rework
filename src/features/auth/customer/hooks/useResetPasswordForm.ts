// src/features/auth/customer/hooks/useResetPasswordForm.ts
'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { resetPassword } from '@/features/auth/services/authService';
import { useValidatedForm } from '@/features/shared/hooks/useValidatedForm';
import { resetPasswordRules } from '@/features/auth/validation/passwordReset';

/**
 * Set a new customer password using the token from the emailed link
 * (?token=...). On success, redirect to login. If the token is missing or the
 * backend rejects it (invalid/expired/used), surface a single error.
 */
export function useResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token') ?? '';
  const [done, setDone] = useState(false);

  const form = useValidatedForm(resetPasswordRules, async (values) => {
    if (!token) {
      return { error: 'This reset link is invalid. Please request a new one.' };
    }
    try {
      await resetPassword('customer', token, values.newPassword);
      setDone(true);
      setTimeout(() => router.push('/auth/login'), 1500);
    } catch (err: unknown) {
      return {
        error:
          err instanceof Error
            ? err.message
            : 'This reset link is invalid or has expired. Please request a new one.',
      };
    }
  });

  return { ...form, error: form.error, token, done };
}