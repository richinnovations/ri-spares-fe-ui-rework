// src/features/auth/services/authService.test.ts
import MockAdapter from 'axios-mock-adapter';
import apiClient from '@/lib/api/client';
import {
  loginCustomer,
  registerCustomer,
  loginSupplier,
  registerSupplier,
  loginAdmin,
  logout,
} from './authService';

const mockSetSession = jest.fn();
const mockClearSession = jest.fn();
const mockGetAccessToken = jest.fn<string | null, []>().mockReturnValue(null);

jest.mock('@/lib/api/auth', () => ({
  setSession:     (module: string, params: unknown) => mockSetSession(module, params),
  clearSession:   (module?: string) => mockClearSession(module),
  getAccessToken: () => mockGetAccessToken(),
}));

// authService goes through the single underlying apiClient (via the mainApi preset).
const mock = new MockAdapter(apiClient);

const customerPayload = {
  accessToken:  'acc',
  refreshToken: 'ref',
  user: { id: 'u1', fullName: 'Alice', email: 'alice@x.com' },
};

const supplierPayload = {
  accessToken:  'acc',
  refreshToken: 'ref',
  supplier: { id: 's1', businessName: 'Acme Parts', email: 'acme@x.com' },
};

const adminPayload = {
  accessToken:  'acc',
  refreshToken: 'ref',
  user: { id: 'a1', email: 'admin@x.com', role: 'SUPER_ADMIN' as const },
};

function ok<T>(data: T) {
  return { success: true, message: 'ok', data };
}

describe('authService', () => {
  afterEach(() => {
    mock.reset();
    jest.clearAllMocks();
  });

  describe('loginCustomer', () => {
    it('posts to /auth/customer/login, stores the customer session, returns user', async () => {
      mock.onPost('/auth/customer/login').reply(200, ok(customerPayload));
      const user = await loginCustomer({ email: 'alice@x.com', password: 'pw' });

      expect(user).toEqual(customerPayload.user);
      expect(mockSetSession).toHaveBeenCalledWith('customer', {
        access: 'acc',
        refresh: 'ref',
        name: 'Alice',
        email: 'alice@x.com',
        role: 'CUSTOMER',
      });
    });
  });

  describe('registerCustomer', () => {
    it('posts to /auth/customer/register, stores the customer session, returns user', async () => {
      mock.onPost('/auth/customer/register').reply(201, ok(customerPayload));
      const user = await registerCustomer({ fullName: 'Alice', email: 'alice@x.com', password: 'pw' });

      expect(user).toEqual(customerPayload.user);
      expect(mockSetSession).toHaveBeenCalledWith('customer', expect.objectContaining({ access: 'acc', refresh: 'ref' }));
    });
  });

  describe('loginSupplier', () => {
    it('posts to /auth/supplier/login, stores the supplier session, returns supplier', async () => {
      mock.onPost('/auth/supplier/login').reply(200, ok(supplierPayload));
      const supplier = await loginSupplier({ email: 'acme@x.com', password: 'pw' });

      expect(supplier).toEqual(supplierPayload.supplier);
      expect(mockSetSession).toHaveBeenCalledWith('supplier', {
        access: 'acc',
        refresh: 'ref',
        name: 'Acme Parts',
        email: 'acme@x.com',
        role: 'SUPPLIER',
      });
    });
  });

  describe('registerSupplier', () => {
    it('maps business_name → businessName and posts to /auth/supplier/register', async () => {
      mock.onPost('/auth/supplier/register').reply(201, ok(supplierPayload));
      const supplier = await registerSupplier({
        email: 'acme@x.com',
        password: 'pw',
        business_name: 'Acme Parts',
        phone: '555-1234',
      });

      expect(supplier).toEqual(supplierPayload.supplier);
      const body = JSON.parse(mock.history.post[0].data as string);
      expect(body.businessName).toBe('Acme Parts');
      expect(body.business_name).toBeUndefined();
    });
  });

  describe('loginAdmin', () => {
    it('posts to /auth/admin/login, stores the admin session with role', async () => {
      mock.onPost('/auth/admin/login').reply(200, ok(adminPayload));
      const user = await loginAdmin({ email: 'admin@x.com', password: 'pw' });

      expect(user).toEqual(adminPayload.user);
      expect(mockSetSession).toHaveBeenCalledWith('admin', {
        access: 'acc',
        refresh: 'ref',
        name: 'admin@x.com',
        email: 'admin@x.com',
        role: 'SUPER_ADMIN',
      });
    });
  });

  describe('logout', () => {
    it('clears the customer session by default', () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      delete (window as any).location;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (window as any).location = { href: '' };

      logout();
      expect(mockClearSession).toHaveBeenCalledWith('customer');
    });
  });
});
