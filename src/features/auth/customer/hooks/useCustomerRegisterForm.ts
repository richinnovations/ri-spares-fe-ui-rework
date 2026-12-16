'use client';

import { useRouter } from 'next/navigation';
import { useAppDispatch } from '@/store/hooks';
import { authLoggedIn } from '@/store/modules/auth/slice';
import { registerCustomer } from '@/features/auth/services/authService';
import { useValidatedForm } from '@/features/shared/hooks/useValidatedForm';
import { customerRegisterRules } from '@/features/auth/validation/customer';

export function useCustomerRegisterForm() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  return useValidatedForm(customerRegisterRules, async (values) => {
    // RegisterCustomerDto is exactly these three fields.
    const dto = {
      fullName: values.fullName.trim(),
      email: values.email.trim(),
      password: values.password,
    };

    try {
      const user = await registerCustomer(dto);
      // Registration auto-logs-in (the service stores the session).
      dispatch(authLoggedIn({ name: user.fullName ?? null, email: user.email ?? null }));
      router.push('/');
    } catch (err: unknown) {
      return {
        error: err instanceof Error ? err.message : 'An error occurred during registration.',
      };
    }
  });
}