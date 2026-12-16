import { NextResponse } from 'next/server';

jest.mock('next/server', () => ({
  NextResponse: {
    next: jest.fn(() => ({ type: 'next' })),
    redirect: jest.fn((url: URL) => ({ type: 'redirect', destination: url.pathname })),
  },
}));

import { middleware } from './middleware';

function makeRequest(pathname: string, cookies: Record<string, string> = {}) {
  return {
    cookies: {
      get: (name: string) =>
        Object.prototype.hasOwnProperty.call(cookies, name)
          ? { value: cookies[name] }
          : undefined,
    },
    nextUrl: { pathname },
    url: `http://localhost${pathname}`,
  } as any;
}

const next = NextResponse.next as jest.Mock;
const redirect = NextResponse.redirect as jest.Mock;

beforeEach(() => {
  next.mockClear();
  redirect.mockClear();
});

describe('public routes', () => {
  it('allows unauthenticated access to /', () => {
    middleware(makeRequest('/'));
    expect(next).toHaveBeenCalled();
    expect(redirect).not.toHaveBeenCalled();
  });

  it('allows unauthenticated access to /search', () => {
    middleware(makeRequest('/search'));
    expect(next).toHaveBeenCalled();
  });

  it('allows unauthenticated access to /product/abc', () => {
    middleware(makeRequest('/product/abc'));
    expect(next).toHaveBeenCalled();
  });
});

describe('auth pages (guest-only)', () => {
  it('allows unauthenticated user to visit /auth/login', () => {
    middleware(makeRequest('/auth/login'));
    expect(next).toHaveBeenCalled();
  });

  it('allows stale session (auth_present but no user_role) to visit /auth/login', () => {
    middleware(makeRequest('/auth/login', { auth_present: '1' }));
    expect(next).toHaveBeenCalled();
    expect(redirect).not.toHaveBeenCalled();
  });

  it('redirects authenticated customer away from /auth/login to /', () => {
    middleware(makeRequest('/auth/login', { auth_present: '1', user_role: 'customer' }));
    expect(redirect).toHaveBeenCalled();
    const url: URL = redirect.mock.calls[0][0];
    expect(url.pathname).toBe('/');
  });

  it('allows supplier to visit /auth/login (different role — may want to switch)', () => {
    middleware(makeRequest('/auth/login', { auth_present: '1', user_role: 'supplier' }));
    expect(next).toHaveBeenCalled();
    expect(redirect).not.toHaveBeenCalled();
  });

  it('allows customer to visit /auth/admin/login (different role — may want to switch)', () => {
    middleware(makeRequest('/auth/admin/login', { auth_present: '1', user_role: 'customer' }));
    expect(next).toHaveBeenCalled();
    expect(redirect).not.toHaveBeenCalled();
  });

  it('redirects authenticated admin away from /auth/admin/login to /admin/dashboard', () => {
    middleware(makeRequest('/auth/admin/login', { auth_present: '1', user_role: 'admin' }));
    const url: URL = redirect.mock.calls[0][0];
    expect(url.pathname).toBe('/admin/dashboard');
  });
});

describe('protected routes — unauthenticated', () => {
  it('redirects unauthenticated user from /account to /auth/login', () => {
    middleware(makeRequest('/account'));
    const url: URL = redirect.mock.calls[0][0];
    expect(url.pathname).toBe('/auth/login');
  });

  it('redirects unauthenticated user from /supplier/dashboard to /auth/supplier/login', () => {
    middleware(makeRequest('/supplier/dashboard'));
    const url: URL = redirect.mock.calls[0][0];
    expect(url.pathname).toBe('/auth/supplier/login');
  });

  it('redirects unauthenticated user from /admin/dashboard to /auth/admin/login', () => {
    middleware(makeRequest('/admin/dashboard'));
    const url: URL = redirect.mock.calls[0][0];
    expect(url.pathname).toBe('/auth/admin/login');
  });

  it('redirects stale session (auth_present, no user_role) from /admin/dashboard to /auth/admin/login', () => {
    middleware(makeRequest('/admin/dashboard', { auth_present: '1' }));
    const url: URL = redirect.mock.calls[0][0];
    expect(url.pathname).toBe('/auth/admin/login');
  });
});

describe('protected routes — wrong role', () => {
  it('redirects customer trying to access /supplier/dashboard to /', () => {
    middleware(makeRequest('/supplier/dashboard', { auth_present: '1', user_role: 'customer' }));
    const url: URL = redirect.mock.calls[0][0];
    expect(url.pathname).toBe('/');
  });

  it('redirects supplier trying to access /admin/dashboard to /supplier/dashboard', () => {
    middleware(makeRequest('/admin/dashboard', { auth_present: '1', user_role: 'supplier' }));
    const url: URL = redirect.mock.calls[0][0];
    expect(url.pathname).toBe('/supplier/dashboard');
  });

  it('redirects admin trying to access /account to /admin/dashboard', () => {
    middleware(makeRequest('/account', { auth_present: '1', user_role: 'admin' }));
    const url: URL = redirect.mock.calls[0][0];
    expect(url.pathname).toBe('/admin/dashboard');
  });
});

describe('protected routes — correct role', () => {
  it('allows customer to access /account', () => {
    middleware(makeRequest('/account', { auth_present: '1', user_role: 'customer' }));
    expect(next).toHaveBeenCalled();
    expect(redirect).not.toHaveBeenCalled();
  });

  it('allows supplier to access /supplier/orders', () => {
    middleware(makeRequest('/supplier/orders', { auth_present: '1', user_role: 'supplier' }));
    expect(next).toHaveBeenCalled();
    expect(redirect).not.toHaveBeenCalled();
  });

  it('allows admin to access /admin/kyc', () => {
    middleware(makeRequest('/admin/kyc', { auth_present: '1', user_role: 'admin' }));
    expect(next).toHaveBeenCalled();
    expect(redirect).not.toHaveBeenCalled();
  });
});
