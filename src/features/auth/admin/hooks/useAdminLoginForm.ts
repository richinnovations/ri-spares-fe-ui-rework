'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useAppDispatch } from '@/store/hooks';
import { authLoggedIn } from '@/store/modules/auth/slice';
import { loginAdmin } from '@/features/auth/services/authService';
import { safeRedirect } from '@/lib/auth/modules';
import { useValidatedForm } from '@/features/shared/hooks/useValidatedForm';
import { adminLoginRules } from '@/features/auth/validation/admin';

export function useAdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const dispatch = useAppDispatch();

  return useValidatedForm(adminLoginRules, async (values) => {
    const email = values.email.trim();
    const password = values.password;

    try {
      const user = await loginAdmin({ email, password });
      // loginAdmin sets the session from token data even when it returns null,
      // so fall back to the entered email for the display name.
      dispatch(
        authLoggedIn({
          name: user?.email ?? email,
          email: user?.email ?? email,
        }),
      );

      const redirect = safeRedirect(searchParams.get('redirect'), 'admin');
      router.push(redirect ?? '/admin');
    } catch (err: unknown) {
      // One message for every failure — never reveal whether the account exists.
      return { error: err instanceof Error ? err.message : 'An error occurred during login.' };
    }
  });
}