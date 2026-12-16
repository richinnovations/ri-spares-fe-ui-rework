// src/features/auth/supplier/hooks/useSupplierRegisterForm.ts
'use client';

import { useRouter } from 'next/navigation';
import { useAppDispatch } from '@/store/hooks';
import { authLoggedIn } from '@/store/modules/auth/slice';
import { registerSupplier } from '@/features/auth/services/authService';
import { useValidatedForm } from '@/features/shared/hooks/useValidatedForm';
import { supplierRegisterRules } from '@/features/auth/validation/supplier';

export function useSupplierRegisterForm() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  return useValidatedForm(supplierRegisterRules, async (values) => {
    // RegisterSupplierDto: { email, password, business_name, phone }
    const dto = {
      email: values.email.trim(),
      password: values.password,
      business_name: values.businessName.trim(),
      phone: values.phone.trim(),
    };

    try {
      const supplier = await registerSupplier(dto);
      // registerSupplier calls setSession — supplier is logged in on signup.
      dispatch(authLoggedIn({ name: supplier.businessName ?? null, email: supplier.email ?? null }));
      router.push('/supplier');
    } catch (err: unknown) {
      return {
        error: err instanceof Error ? err.message : 'An error occurred during registration.',
      };
    }
  });
}