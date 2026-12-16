// src/features/auth/customer/hooks/useForgotPasswordForm.ts
'use client';

import { useState } from 'react';
import { forgotPassword } from '@/features/auth/services/authService';
import { useValidatedForm } from '@/features/shared/hooks/useValidatedForm';
import { forgotPasswordRules } from '@/features/auth/validation/passwordReset';

/**
 * Request a customer password-reset link. On success we show a confirmation
 * message rather than redirecting — the user's next step is their inbox.
 * The backend is enumeration-safe, so we always show the same success state.
 */
export function useForgotPasswordForm() {
  const [sent, setSent] = useState(false);
  const [sentMessage, setSentMessage] = useState('');

  const form = useValidatedForm(forgotPasswordRules, async (values) => {
    try {
      const { message } = await forgotPassword('customer', values.email.trim());
      setSentMessage(message);
      setSent(true);
    } catch (err: unknown) {
      return {
        error: err instanceof Error ? err.message : 'Something went wrong. Please try again.',
      };
    }
  });

  return { ...form, error: form.error, sent, sentMessage };
}