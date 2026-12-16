// src/features/auth/services/authService.ts
//
// Calls partlogiq-server auth endpoints directly. Stores each login in its own
// module-scoped session (see lib/api/auth.ts) so customer/supplier/admin can be logged in
// at the same time. Post-login redirects live in the form components.

import mainApi from '@/lib/api/mainApi';
import { setSession, clearSession } from '@/lib/api/auth';
import { MODULES, type ModuleKey } from '@/lib/auth/modules';
import type {
  ApiResponse,
  LoginCustomerDto,
  RegisterCustomerDto,
  LoginSupplierDto,
  RegisterSupplierDto,
  LoginAdminDto,
  CustomerLoginResponse,
  SupplierLoginResponse,
  AdminLoginResponse,
  CustomerUser,
  SupplierUser,
  AdminUser,
} from '@/lib/api/types';

export async function loginCustomer(dto: LoginCustomerDto): Promise<CustomerUser> {
  const { data } = await mainApi.post<ApiResponse<CustomerLoginResponse>>(
    '/auth/customer/login',
    dto,
  );
  setSession('customer', {
    access: data.data.accessToken,
    refresh: data.data.refreshToken,
    name: data.data.user.fullName,
    email: data.data.user.email,
    role: 'CUSTOMER',
  });
  return data.data.user;
}

export async function registerCustomer(dto: RegisterCustomerDto): Promise<CustomerUser> {
  const { data } = await mainApi.post<ApiResponse<CustomerLoginResponse>>(
    '/auth/customer/register',
    dto,
  );
  setSession('customer', {
    access: data.data.accessToken,
    refresh: data.data.refreshToken,
    name: data.data.user.fullName,
    email: data.data.user.email,
    role: 'CUSTOMER',
  });
  return data.data.user;
}

export async function loginSupplier(dto: LoginSupplierDto): Promise<SupplierUser> {
  const { data } = await mainApi.post<ApiResponse<SupplierLoginResponse>>(
    '/auth/supplier/login',
    dto,
  );
  setSession('supplier', {
    access: data.data.accessToken,
    refresh: data.data.refreshToken,
    name: data.data.supplier.businessName,
    email: data.data.supplier.email,
    role: 'SUPPLIER',
  });
  return data.data.supplier;
}

export async function registerSupplier(dto: RegisterSupplierDto): Promise<SupplierUser> {
  const { data } = await mainApi.post<ApiResponse<SupplierLoginResponse>>(
    '/auth/supplier/register',
    {
      email: dto.email,
      password: dto.password,
      businessName: dto.business_name,
      phone: dto.phone,
    },
  );
  setSession('supplier', {
    access: data.data.accessToken,
    refresh: data.data.refreshToken,
    name: data.data.supplier.businessName,
    email: data.data.supplier.email,
    role: 'SUPPLIER',
  });
  return data.data.supplier;
}

export async function loginAdmin(dto: LoginAdminDto): Promise<AdminUser | null> {
  const { data } = await mainApi.post<ApiResponse<AdminLoginResponse>>(
    '/auth/admin/login',
    dto,
  );
  const user = data.data.user;
  setSession('admin', {
    access: data.data.accessToken,
    refresh: data.data.refreshToken,
    name: user?.email ?? dto.email,
    email: user?.email ?? dto.email,
    role: user?.role ?? 'ADMIN',
  });
  return user ?? null;
}

/** Log out of a single module (defaults to customer). Other modules stay logged in. */
export function logout(module: ModuleKey = 'customer'): void {
  clearSession(module);
  window.location.href = MODULES[module].loginPath;
}


type ResetRole = 'customer' | 'supplier';

export async function forgotPassword(role: ResetRole, email: string): Promise<{ message: string }> {
  const { data } = await mainApi.post<ApiResponse<null>>(
    `/auth/${role}/forgot-password`,
    { email },
  );
  return { message: data.message };
}

export async function resetPassword(
  role: ResetRole,
  token: string,
  newPassword: string,
): Promise<{ message: string }> {
  const { data } = await mainApi.post<ApiResponse<null>>(
    `/auth/${role}/reset-password`,
    { token, newPassword },
  );
  return { message: data.message };
}