import { getRoleHome, getRoleLoginPath } from './roles';

describe('getRoleHome', () => {
  it('returns / for customer', () => {
    expect(getRoleHome('customer')).toBe('/');
  });

  it('returns /supplier/dashboard for supplier', () => {
    expect(getRoleHome('supplier')).toBe('/supplier/dashboard');
  });

  it('returns /admin/dashboard for admin', () => {
    expect(getRoleHome('admin')).toBe('/admin/dashboard');
  });

  it('returns / for undefined', () => {
    expect(getRoleHome(undefined)).toBe('/');
  });

  it('returns / for unknown string', () => {
    expect(getRoleHome('unknown')).toBe('/');
  });
});

describe('getRoleLoginPath', () => {
  it('returns /auth/admin/login for admin routes', () => {
    expect(getRoleLoginPath('/admin/dashboard')).toBe('/auth/admin/login');
    expect(getRoleLoginPath('/admin/kyc')).toBe('/auth/admin/login');
  });

  it('returns /auth/supplier/login for supplier routes', () => {
    expect(getRoleLoginPath('/supplier/dashboard')).toBe('/auth/supplier/login');
    expect(getRoleLoginPath('/supplier/orders')).toBe('/auth/supplier/login');
  });

  it('returns /auth/login for customer routes', () => {
    expect(getRoleLoginPath('/account')).toBe('/auth/login');
    expect(getRoleLoginPath('/profile')).toBe('/auth/login');
  });
});
