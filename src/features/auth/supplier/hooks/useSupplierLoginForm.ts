'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useAppDispatch } from '@/store/hooks';
import { authLoggedIn } from '@/store/modules/auth/slice';
import { loginSupplier } from '@/features/auth/services/authService';
import { safeRedirect } from '@/lib/auth/modules';
import { useValidatedForm } from '@/features/shared/hooks/useValidatedForm';
import { supplierLoginRules } from '@/features/auth/validation/supplier';

export function useSupplierLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const dispatch = useAppDispatch();

  return useValidatedForm(supplierLoginRules, async (values) => {
    const email = values.email.trim();
    const password = values.password;

    try {
      const supplier = await loginSupplier({ email, password });
      dispatch(authLoggedIn({ name: supplier.businessName ?? null, email: supplier.email ?? null }));

      const redirect = safeRedirect(searchParams.get('redirect'), 'supplier');
      router.push(redirect ?? '/supplier');
    } catch (err: unknown) {
      return { error: err instanceof Error ? err.message : 'An error occurred during login.' };
    }
  });
}