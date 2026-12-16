'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useAppDispatch } from '@/store/hooks';
import { authLoggedIn } from '@/store/modules/auth/slice';
import { loginCustomer } from '@/features/auth/services/authService';
import { safeRedirect } from '@/lib/auth/modules';
import { useValidatedForm } from '@/features/shared/hooks/useValidatedForm';
import { customerLoginRules } from '@/features/auth/validation/customer';

export function useCustomerLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const dispatch = useAppDispatch();

  return useValidatedForm(customerLoginRules, async (values) => {
    const email = values.email.trim();
    const password = values.password;

    try {
      const user = await loginCustomer({ email, password });
      const hasPendingCartItem = !!localStorage.getItem('pending_cart_item');
      dispatch(authLoggedIn({ name: user.fullName ?? null, email: user.email ?? null }));

      const redirect = safeRedirect(searchParams.get('redirect'), 'customer');
      if (redirect) {
        router.push(redirect);
      } else if (hasPendingCartItem) {
        router.push('/cart');
      } else {
        router.push('/');
      }
    } catch (err: unknown) {
      return { error: err instanceof Error ? err.message : 'An error occurred during login.' };
    }
  });
}