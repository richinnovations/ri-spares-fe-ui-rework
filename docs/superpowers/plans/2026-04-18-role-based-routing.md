# Role-Based Routing Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement middleware-enforced role-based routing for customer, supplier, and admin users coexisting in one Next.js app, with the supplier SPA migrated to real routes.

**Architecture:** A new `src/lib/auth/roles.ts` provides `getRoleHome`/`getRoleLoginPath` utilities used by both middleware and login forms. `setUserMeta()` in `auth.ts` sets a `user_role` cookie (non-httpOnly, middleware-readable) alongside existing localStorage. Middleware rewrites the route enforcement logic using role + auth cookies. `SupplierLayout` drops its `activeTab` SPA pattern and uses `usePathname()` instead; a new `src/app/supplier/layout.tsx` + per-route `page.tsx` files replace the single `src/app/supplier/page.tsx`.

**Tech Stack:** Next.js 15 App Router, TypeScript, Jest/jsdom, `next/navigation`, `next/server`

---

## File Map

| File | Action | Responsibility |
|---|---|---|
| `src/lib/auth/roles.ts` | Create | `UserRole` type, `getRoleHome()`, `getRoleLoginPath()` |
| `src/lib/auth/roles.test.ts` | Create | Unit tests for role utilities |
| `src/lib/api/auth.ts` | Modify | `setUserMeta` sets `user_role` cookie; `clearTokens` deletes it; `getSessionFromStorage` returns `userType` |
| `src/lib/api/auth.test.ts` | Modify | Add tests for new cookie behaviour and `userType` in session |
| `src/hooks/useAuthStatus.ts` | Modify | Add `userType` field to returned state |
| `src/middleware.ts` | Modify | Full rewrite — role-aware route enforcement |
| `src/middleware.test.ts` | Create | Unit tests for middleware decision logic |
| `src/features/auth/supplier/components/SupplierLoginForm.tsx` | Modify | Redirect to `/supplier/dashboard` after login |
| `src/features/auth/admin/components/AdminLoginForm.tsx` | Modify | Redirect to `/admin/dashboard` after login |
| `src/features/supplier/components/SupplierLayout.tsx` | Modify | Remove SPA `activeTab`; accept `children`; use `usePathname()` for active state |
| `src/app/supplier/layout.tsx` | Create | Thin layout: `<SupplierLayout>{children}</SupplierLayout>` |
| `src/app/supplier/page.tsx` | Modify | Immediate server-side redirect to `/supplier/dashboard` |
| `src/app/supplier/dashboard/page.tsx` | Create | Renders `<DashboardOverview />` |
| `src/app/supplier/orders/page.tsx` | Create | Renders `<AllOrders />` |
| `src/app/supplier/products/page.tsx` | Create | Renders `<AllProducts />` |
| `src/app/supplier/products/add/page.tsx` | Create | Renders `<AddNewProduct />` |
| `src/app/supplier/products/catalogs/page.tsx` | Create | Renders `<ProductCatalogs />` |
| `src/app/supplier/delivery/page.tsx` | Create | Renders `<OrderDelivery />` |
| `src/app/supplier/upload/page.tsx` | Create | Renders `<BulkUpload />` |
| `src/app/supplier/profile/page.tsx` | Create | Renders `<EditProfile />` |
| `src/app/supplier/messages/page.tsx` | Create | Placeholder page |
| `src/app/supplier/earnings/page.tsx` | Create | Placeholder page |
| `src/app/supplier/withdraw/page.tsx` | Create | Placeholder page |
| `src/app/supplier/settings/store/page.tsx` | Create | Placeholder page |
| `src/app/supplier/settings/payment/page.tsx` | Create | Placeholder page |

---

## Task 1: Role Utilities

**Files:**
- Create: `src/lib/auth/roles.ts`
- Create: `src/lib/auth/roles.test.ts`

- [ ] **Step 1: Write the failing tests**

Create `src/lib/auth/roles.test.ts`:

```typescript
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
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
cd C:/Projects/Plog/partlogiq-fe
npx jest src/lib/auth/roles.test.ts --no-coverage
```

Expected: FAIL — `Cannot find module './roles'`

- [ ] **Step 3: Create `src/lib/auth/roles.ts`**

```typescript
export type UserRole = 'customer' | 'supplier' | 'admin';

export function getRoleHome(role: UserRole | string | undefined): string {
  if (role === 'supplier') return '/supplier/dashboard';
  if (role === 'admin') return '/admin/dashboard';
  return '/';
}

export function getRoleLoginPath(pathname: string): string {
  if (pathname.startsWith('/admin')) return '/auth/admin/login';
  if (pathname.startsWith('/supplier')) return '/auth/supplier/login';
  return '/auth/login';
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npx jest src/lib/auth/roles.test.ts --no-coverage
```

Expected: PASS — 8 tests passing

- [ ] **Step 5: Commit**

```bash
git add src/lib/auth/roles.ts src/lib/auth/roles.test.ts
git commit -m "feat: add role utilities (getRoleHome, getRoleLoginPath)"
```

---

## Task 2: Update `auth.ts` — Set `user_role` Cookie

**Files:**
- Modify: `src/lib/api/auth.ts`
- Modify: `src/lib/api/auth.test.ts`

The `setUserMeta()` function already receives the role. We add one `setCookie('user_role', params.userType)` call there. `clearTokens()` adds one `deleteCookie('user_role')` call. `getSessionFromStorage()` gains a `userType` field.

- [ ] **Step 1: Add tests for new behaviour to `src/lib/api/auth.test.ts`**

The file is at `src/lib/api/auth.test.ts`. Add these test cases inside `describe('auth helpers', () => {`:

After the existing `describe('clearTokens', ...)` block, add:

```typescript
  describe('setUserMeta + user_role cookie', () => {
    it('sets user_role cookie when setUserMeta is called', () => {
      const { setUserMeta } = require('./auth');
      setUserMeta({ userType: 'supplier', name: 'Acme', email: 'a@b.com' });
      expect(document.cookie).toContain('user_role=supplier');
    });
  });

  describe('getSessionFromStorage with userType', () => {
    it('returns userType null when not logged in', () => {
      expect(getSessionFromStorage().userType).toBeNull();
    });

    it('returns userType from localStorage when logged in', () => {
      localStorage.setItem('auth_token', 'tok');
      localStorage.setItem('user_type', 'admin');
      expect(getSessionFromStorage().userType).toBe('admin');
    });
  });
```

- [ ] **Step 2: Run tests to verify new cases fail**

```bash
npx jest src/lib/api/auth.test.ts --no-coverage
```

Expected: FAIL on `getSessionFromStorage().userType` (property does not exist) and cookie test.

- [ ] **Step 3: Update `src/lib/api/auth.ts`**

Make three edits:

**Edit 1 — `setUserMeta`: add cookie call (line ~51, after `adminRole` block)**

Replace the entire `setUserMeta` function:

```typescript
export function setUserMeta(params: {
  userType: 'customer' | 'supplier' | 'admin';
  name: string;
  email: string;
  adminRole?: 'ADMIN' | 'SUPER_ADMIN';
}): void {
  localStorage.setItem(KEYS.userType, params.userType);
  localStorage.setItem(KEYS.userName, params.name);
  localStorage.setItem(KEYS.userEmail, params.email);
  if (params.adminRole) {
    localStorage.setItem(KEYS.adminRole, params.adminRole);
  }
  setCookie('user_role', params.userType);
}
```

**Edit 2 — `clearTokens`: delete `user_role` cookie**

Replace the entire `clearTokens` function:

```typescript
export function clearTokens(): void {
  Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
  deleteCookie('auth_present');
  deleteCookie('user_role');
}
```

**Edit 3 — `getSessionFromStorage`: add `userType` to return**

Replace the entire `getSessionFromStorage` function:

```typescript
export function getSessionFromStorage(): {
  loggedIn: boolean;
  name: string | null;
  email: string | null;
  userType: 'customer' | 'supplier' | 'admin' | null;
} {
  const token = localStorage.getItem(KEYS.accessToken);
  if (!token) return { loggedIn: false, name: null, email: null, userType: null };
  return {
    loggedIn: true,
    name:     localStorage.getItem(KEYS.userName),
    email:    localStorage.getItem(KEYS.userEmail),
    userType: getUserType(),
  };
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npx jest src/lib/api/auth.test.ts --no-coverage
```

Expected: PASS — all existing tests plus 3 new tests passing.

- [ ] **Step 5: Commit**

```bash
git add src/lib/api/auth.ts src/lib/api/auth.test.ts
git commit -m "feat: set user_role cookie in setUserMeta; add userType to getSessionFromStorage"
```

---

## Task 3: Update `useAuthStatus` Hook

**Files:**
- Modify: `src/hooks/useAuthStatus.ts`

No new test file needed — this hook is a thin wrapper around `getSessionFromStorage` which is already tested. The change is one additional field in returned state.

- [ ] **Step 1: Replace `src/hooks/useAuthStatus.ts`**

```typescript
import { useState, useEffect } from 'react';
import { getSessionFromStorage } from '@/lib/api/auth';
import type { UserRole } from '@/lib/auth/roles';

export function useAuthStatus() {
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [userType, setUserType] = useState<UserRole | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const session = getSessionFromStorage();
        setIsLoggedIn(session.loggedIn);
        setUserType(session.userType as UserRole | null);
        setLoading(false);
    }, []);

    return { isLoggedIn, userType, loading };
}
```

- [ ] **Step 2: Run all tests to check nothing broke**

```bash
npx jest --no-coverage
```

Expected: All tests passing (existing `useAuthStatus` callers only destructure `isLoggedIn` and `loading`, so they are unaffected).

- [ ] **Step 3: Commit**

```bash
git add src/hooks/useAuthStatus.ts
git commit -m "feat: add userType to useAuthStatus hook"
```

---

## Task 4: Rewrite Middleware

**Files:**
- Modify: `src/middleware.ts`
- Create: `src/middleware.test.ts`

- [ ] **Step 1: Write the failing middleware tests**

Create `src/middleware.test.ts`:

```typescript
import { NextResponse } from 'next/server';

// Mock next/server before importing middleware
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

  it('redirects authenticated customer away from /auth/login to /', () => {
    middleware(makeRequest('/auth/login', { auth_present: '1', user_role: 'customer' }));
    expect(redirect).toHaveBeenCalled();
    const url: URL = redirect.mock.calls[0][0];
    expect(url.pathname).toBe('/');
  });

  it('redirects authenticated supplier away from /auth/login to /supplier/dashboard', () => {
    middleware(makeRequest('/auth/login', { auth_present: '1', user_role: 'supplier' }));
    expect(redirect).toHaveBeenCalled();
    const url: URL = redirect.mock.calls[0][0];
    expect(url.pathname).toBe('/supplier/dashboard');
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
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npx jest src/middleware.test.ts --no-coverage
```

Expected: FAIL — current middleware has no role awareness.

- [ ] **Step 3: Replace `src/middleware.ts`**

```typescript
import { NextResponse, type NextRequest } from 'next/server';
import { getRoleHome, getRoleLoginPath, type UserRole } from '@/lib/auth/roles';

const PUBLIC_EXACT = new Set(['/', '/search']);
const PUBLIC_PREFIXES = ['/product/'];
const AUTH_PATHS = [
  '/auth/login',
  '/auth/register',
  '/auth/supplier/login',
  '/auth/supplier/register',
  '/auth/admin/login',
];
const CUSTOMER_PREFIXES = ['/account', '/profile', '/orders'];

type RouteClass = UserRole | 'public' | 'auth-only';

function classifyRoute(pathname: string): RouteClass {
  if (PUBLIC_EXACT.has(pathname)) return 'public';
  if (PUBLIC_PREFIXES.some((p) => pathname.startsWith(p))) return 'public';
  if (AUTH_PATHS.some((p) => pathname === p)) return 'auth-only';
  if (pathname.startsWith('/admin')) return 'admin';
  if (pathname.startsWith('/supplier')) return 'supplier';
  if (CUSTOMER_PREFIXES.some((p) => pathname === p || pathname.startsWith(p + '/'))) {
    return 'customer';
  }
  return 'public';
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const authPresent = request.cookies.get('auth_present')?.value;
  const userRole = request.cookies.get('user_role')?.value as UserRole | undefined;

  const routeClass = classifyRoute(pathname);

  if (routeClass === 'public') {
    return NextResponse.next();
  }

  if (routeClass === 'auth-only') {
    if (authPresent) {
      return NextResponse.redirect(new URL(getRoleHome(userRole), request.url));
    }
    return NextResponse.next();
  }

  // Protected route — requires a specific role
  if (!authPresent) {
    return NextResponse.redirect(new URL(getRoleLoginPath(pathname), request.url));
  }

  if (userRole !== routeClass) {
    return NextResponse.redirect(new URL(getRoleHome(userRole), request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
```

- [ ] **Step 4: Run middleware tests to verify they pass**

```bash
npx jest src/middleware.test.ts --no-coverage
```

Expected: PASS — all middleware tests passing.

- [ ] **Step 5: Run full test suite**

```bash
npx jest --no-coverage
```

Expected: All tests passing.

- [ ] **Step 6: Commit**

```bash
git add src/middleware.ts src/middleware.test.ts
git commit -m "feat: rewrite middleware with role-based routing enforcement"
```

---

## Task 5: Fix Login Form Redirect Targets

**Files:**
- Modify: `src/features/auth/supplier/components/SupplierLoginForm.tsx` (line 37)
- Modify: `src/features/auth/admin/components/AdminLoginForm.tsx` (line 52)

The supplier login currently redirects to `/supplier` and admin login redirects to `/`. Both need to point to the correct role home.

- [ ] **Step 1: Fix `SupplierLoginForm.tsx`**

In `src/features/auth/supplier/components/SupplierLoginForm.tsx`, change line 37:

```typescript
            router.push('/supplier');
```

to:

```typescript
            router.push('/supplier/dashboard');
```

- [ ] **Step 2: Fix `AdminLoginForm.tsx`**

In `src/features/auth/admin/components/AdminLoginForm.tsx`, change line 52:

```typescript
            router.push('/');
```

to:

```typescript
            router.push('/admin/dashboard');
```

- [ ] **Step 3: Run tests**

```bash
npx jest --no-coverage
```

Expected: All tests passing.

- [ ] **Step 4: Commit**

```bash
git add src/features/auth/supplier/components/SupplierLoginForm.tsx src/features/auth/admin/components/AdminLoginForm.tsx
git commit -m "fix: redirect supplier to /supplier/dashboard and admin to /admin/dashboard after login"
```

---

## Task 6: Refactor SupplierLayout — Remove SPA Tab Pattern

**Files:**
- Modify: `src/features/supplier/components/SupplierLayout.tsx`

Remove `activeTab` state, `renderContent()` switch, and the `useEffect` auth guard (middleware handles it). Add `children` prop. Use `usePathname()` for active state. Update sidebar clicks to `router.push(href)`.

- [ ] **Step 1: Replace `src/features/supplier/components/SupplierLayout.tsx`**

```typescript
'use client';

import { useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import {
    Box, Group, Stack, Text, UnstyledButton, Menu, Avatar, ActionIcon, Title, ScrollArea, Collapse
} from '@mantine/core';
import {
    FaChartPie, FaShippingFast, FaBox, FaUpload, FaEnvelope,
    FaWallet, FaCog, FaDollarSign, FaUserEdit, FaSignOutAlt, FaBell, FaBars, FaChevronDown, FaChevronUp
} from 'react-icons/fa';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import { getSessionFromStorage, clearTokens } from '@/lib/api/auth';
import { useEffect } from 'react';

interface SidebarChild {
    label: string;
    href: string;
}

interface SidebarItem {
    label: string;
    icon: React.ComponentType<{ size?: number }>;
    href: string;
    children?: SidebarChild[];
}

const sidebarItems: SidebarItem[] = [
    { label: 'Dashboard', icon: FaChartPie, href: '/supplier/dashboard' },
    { label: 'Delivery', icon: FaShippingFast, href: '/supplier/delivery' },
    { label: 'Orders', icon: FaBox, href: '/supplier/orders' },
    {
        label: 'Products',
        icon: FaBox,
        href: '/supplier/products',
        children: [
            { label: 'Add New Product', href: '/supplier/products/add' },
            { label: 'All Products', href: '/supplier/products' },
            { label: 'Product Catalogs', href: '/supplier/products/catalogs' },
        ],
    },
    { label: 'Bulk Item Upload', icon: FaUpload, href: '/supplier/upload' },
    { label: 'Messages', icon: FaEnvelope, href: '/supplier/messages' },
    { label: 'Withdraw', icon: FaWallet, href: '/supplier/withdraw' },
    {
        label: 'Settings',
        icon: FaCog,
        href: '/supplier/settings',
        children: [
            { label: 'Store Settings', href: '/supplier/settings/store' },
            { label: 'Payment Details', href: '/supplier/settings/payment' },
        ],
    },
    { label: 'Total Earnings', icon: FaDollarSign, href: '/supplier/earnings' },
    { label: 'Edit Profile', icon: FaUserEdit, href: '/supplier/profile' },
];

interface SupplierLayoutProps {
    children: React.ReactNode;
}

export default function SupplierLayout({ children }: SupplierLayoutProps) {
    const [userName, setUserName] = useState('Supplier Name');
    const [collapsed, setCollapsed] = useState(false);
    const router = useRouter();
    const pathname = usePathname();
    const text = UI_TEXT.supplierDashboard?.sidebar;

    useEffect(() => {
        const session = getSessionFromStorage();
        if (session.name) setUserName(session.name);
    }, []);

    const handleLogout = () => {
        clearTokens();
        router.push('/auth/supplier/login');
    };

    const isItemActive = (href: string) => pathname === href || pathname.startsWith(href + '/');

    return (
        <Box style={{ display: 'flex', height: '100vh', backgroundColor: '#f8fafc' }}>
            {/* Sidebar */}
            <Box style={{
                width: collapsed ? '80px' : '260px',
                backgroundColor: '#ffffff',
                borderRight: '1px solid #e2e8f0',
                display: 'flex',
                flexDirection: 'column',
                transition: 'width 0.3s ease'
            }}>
                <Box p="lg" style={{ borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: collapsed ? 'center' : 'flex-start' }}>
                    <Title order={3} fw={900} style={{ color: '#1e3a8a', letterSpacing: '0.5px' }}>
                        {collapsed ? 'PL' : 'PartLogiQ'}
                    </Title>
                </Box>

                <ScrollArea style={{ flex: 1 }} p="md">
                    <Stack gap="xs">
                        {sidebarItems.map((item) => {
                            const hasChildren = !!item.children;
                            const isOpen = hasChildren && pathname.startsWith(item.href);
                            const isActive = !hasChildren && isItemActive(item.href);

                            return (
                                <Box key={item.href}>
                                    <UnstyledButton
                                        onClick={() => {
                                            if (!hasChildren) {
                                                router.push(item.href);
                                            }
                                        }}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '12px',
                                            padding: '12px 16px',
                                            borderRadius: '8px',
                                            backgroundColor: isActive || isOpen ? '#5383e8' : 'transparent',
                                            color: isActive || isOpen ? '#ffffff' : '#475569',
                                            fontWeight: isActive || isOpen ? 600 : 500,
                                            fontSize: '14px',
                                            justifyContent: collapsed ? 'center' : 'flex-start',
                                            width: '100%',
                                            transition: 'all 0.2s'
                                        }}
                                    >
                                        <item.icon size={16} />
                                        {!collapsed && <Text size="sm" fw="inherit" style={{ flex: 1 }}>{item.label}</Text>}
                                        {!collapsed && hasChildren && (
                                            isOpen ? <FaChevronUp size={12} /> : <FaChevronDown size={12} />
                                        )}
                                    </UnstyledButton>

                                    {!collapsed && hasChildren && (
                                        <Collapse in={isOpen}>
                                            <Box style={{ position: 'relative', marginLeft: '24px', paddingLeft: '0' }}>
                                                <Box style={{
                                                    position: 'absolute',
                                                    left: '16px',
                                                    top: 0,
                                                    bottom: 0,
                                                    width: '1px',
                                                    backgroundColor: '#e2e8f0'
                                                }} />
                                                <Stack gap={0} mt={4}>
                                                    {item.children!.map((sub) => {
                                                        const isSubActive = pathname === sub.href;
                                                        return (
                                                            <UnstyledButton
                                                                key={sub.href}
                                                                onClick={() => router.push(sub.href)}
                                                                style={{
                                                                    display: 'flex',
                                                                    alignItems: 'center',
                                                                    padding: '10px 16px',
                                                                    paddingLeft: '32px',
                                                                    color: isSubActive ? '#2b7fff' : '#4b5563',
                                                                    fontWeight: isSubActive ? 600 : 400,
                                                                    fontSize: '14px',
                                                                    position: 'relative',
                                                                    backgroundColor: 'transparent'
                                                                }}
                                                            >
                                                                {isSubActive && (
                                                                    <Box style={{
                                                                        position: 'absolute',
                                                                        left: '16px',
                                                                        top: 0,
                                                                        bottom: 0,
                                                                        width: '2px',
                                                                        backgroundColor: '#2b7fff'
                                                                    }} />
                                                                )}
                                                                <Text size="sm" fw="inherit">{sub.label}</Text>
                                                            </UnstyledButton>
                                                        );
                                                    })}
                                                </Stack>
                                            </Box>
                                        </Collapse>
                                    )}
                                </Box>
                            );
                        })}
                    </Stack>
                </ScrollArea>

                <Box p="md" style={{ borderTop: '1px solid #e2e8f0' }}>
                    <UnstyledButton
                        onClick={handleLogout}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            padding: '12px 16px',
                            color: '#e11d48',
                            fontWeight: 600,
                            justifyContent: collapsed ? 'center' : 'flex-start',
                            width: '100%'
                        }}
                    >
                        <FaSignOutAlt size={16} />
                        {!collapsed && <Text size="sm">Logout</Text>}
                    </UnstyledButton>
                </Box>
            </Box>

            {/* Main Content Area */}
            <Box style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                {/* Top Header */}
                <Group justify="space-between" p="md" style={{ backgroundColor: '#ffffff', borderBottom: '1px solid #e2e8f0' }}>
                    <ActionIcon variant="subtle" color="black" onClick={() => setCollapsed(!collapsed)}>
                        <FaBars size={18} />
                    </ActionIcon>

                    <Group gap="md">
                        <ActionIcon variant="light" color="gray" radius="xl" size="md">
                            <FaBell size={16} />
                        </ActionIcon>

                        <Menu shadow="md" width={200}>
                            <Menu.Target>
                                <UnstyledButton style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <Avatar color="blue" radius="xl">S</Avatar>
                                    <Box style={{ textAlign: 'left' }}>
                                        <Text size="sm" fw={600}>{userName}</Text>
                                        <Text size="xs" c="dimmed">Seller</Text>
                                    </Box>
                                </UnstyledButton>
                            </Menu.Target>
                            <Menu.Dropdown>
                                <Menu.Item leftSection={<FaUserEdit size={14} />} onClick={() => router.push('/supplier/profile')}>Edit Profile</Menu.Item>
                                <Menu.Item leftSection={<FaCog size={14} />} onClick={() => router.push('/supplier/settings/store')}>Settings</Menu.Item>
                                <Menu.Item color="red" leftSection={<FaSignOutAlt size={14} />} onClick={handleLogout}>Logout</Menu.Item>
                            </Menu.Dropdown>
                        </Menu>
                    </Group>
                </Group>

                {/* Page Content */}
                <Box p="xl" style={{ flex: 1, overflowY: 'auto' }}>
                    {children}
                </Box>
            </Box>
        </Box>
    );
}
```

- [ ] **Step 2: Run tests**

```bash
npx jest --no-coverage
```

Expected: All tests passing.

- [ ] **Step 3: Commit**

```bash
git add src/features/supplier/components/SupplierLayout.tsx
git commit -m "refactor: convert SupplierLayout from SPA tab pattern to Next.js layout with children"
```

---

## Task 7: Create Supplier App Route Tree

**Files:**
- Create: `src/app/supplier/layout.tsx`
- Modify: `src/app/supplier/page.tsx`
- Create: `src/app/supplier/dashboard/page.tsx`
- Create: `src/app/supplier/orders/page.tsx`
- Create: `src/app/supplier/products/page.tsx`
- Create: `src/app/supplier/products/add/page.tsx`
- Create: `src/app/supplier/products/catalogs/page.tsx`
- Create: `src/app/supplier/delivery/page.tsx`
- Create: `src/app/supplier/upload/page.tsx`
- Create: `src/app/supplier/profile/page.tsx`
- Create: `src/app/supplier/messages/page.tsx`
- Create: `src/app/supplier/earnings/page.tsx`
- Create: `src/app/supplier/withdraw/page.tsx`
- Create: `src/app/supplier/settings/store/page.tsx`
- Create: `src/app/supplier/settings/payment/page.tsx`

- [ ] **Step 1: Create `src/app/supplier/layout.tsx`**

```typescript
import SupplierLayout from '@/features/supplier/components/SupplierLayout';

export default function SupplierRootLayout({ children }: { children: React.ReactNode }) {
  return <SupplierLayout>{children}</SupplierLayout>;
}
```

- [ ] **Step 2: Replace `src/app/supplier/page.tsx` with a redirect**

```typescript
import { redirect } from 'next/navigation';

export default function SupplierIndexPage() {
  redirect('/supplier/dashboard');
}
```

- [ ] **Step 3: Create `src/app/supplier/dashboard/page.tsx`**

```typescript
'use client';

import DashboardOverview from '@/features/supplier/components/DashboardOverview';

export default function SupplierDashboardPage() {
  return <DashboardOverview />;
}
```

- [ ] **Step 4: Create `src/app/supplier/orders/page.tsx`**

```typescript
'use client';

import AllOrders from '@/features/supplier/components/AllOrders';

export default function SupplierOrdersPage() {
  return <AllOrders />;
}
```

- [ ] **Step 5: Create `src/app/supplier/products/page.tsx`**

```typescript
'use client';

import AllProducts from '@/features/supplier/components/AllProducts';

export default function SupplierProductsPage() {
  return <AllProducts />;
}
```

- [ ] **Step 6: Create `src/app/supplier/products/add/page.tsx`**

```typescript
'use client';

import AddNewProduct from '@/features/supplier/components/AddNewProduct';

export default function SupplierAddProductPage() {
  return <AddNewProduct />;
}
```

- [ ] **Step 7: Create `src/app/supplier/products/catalogs/page.tsx`**

```typescript
'use client';

import ProductCatalogs from '@/features/supplier/components/ProductCatalogs';

export default function SupplierProductCatalogsPage() {
  return <ProductCatalogs />;
}
```

- [ ] **Step 8: Create `src/app/supplier/delivery/page.tsx`**

```typescript
'use client';

import OrderDelivery from '@/features/supplier/components/OrderDelivery';

export default function SupplierDeliveryPage() {
  return <OrderDelivery />;
}
```

- [ ] **Step 9: Create `src/app/supplier/upload/page.tsx`**

```typescript
'use client';

import BulkUpload from '@/features/supplier/components/BulkUpload';

export default function SupplierUploadPage() {
  return <BulkUpload />;
}
```

- [ ] **Step 10: Create `src/app/supplier/profile/page.tsx`**

```typescript
'use client';

import EditProfile from '@/features/supplier/components/EditProfile';

export default function SupplierProfilePage() {
  return <EditProfile />;
}
```

- [ ] **Step 11: Create placeholder pages for messages, earnings, withdraw, settings/store, settings/payment**

Create `src/app/supplier/messages/page.tsx`:

```typescript
export default function SupplierMessagesPage() {
  return <div>Messages — coming soon</div>;
}
```

Create `src/app/supplier/earnings/page.tsx`:

```typescript
export default function SupplierEarningsPage() {
  return <div>Earnings — coming soon</div>;
}
```

Create `src/app/supplier/withdraw/page.tsx`:

```typescript
export default function SupplierWithdrawPage() {
  return <div>Withdraw — coming soon</div>;
}
```

Create `src/app/supplier/settings/store/page.tsx`:

```typescript
export default function SupplierStoreSettingsPage() {
  return <div>Store Settings — coming soon</div>;
}
```

Create `src/app/supplier/settings/payment/page.tsx`:

```typescript
export default function SupplierPaymentSettingsPage() {
  return <div>Payment Details — coming soon</div>;
}
```

- [ ] **Step 12: Run full test suite**

```bash
npx jest --no-coverage
```

Expected: All tests passing.

- [ ] **Step 13: Verify build compiles**

```bash
cd C:/Projects/Plog/partlogiq-fe && npm run build 2>&1 | tail -20
```

Expected: `✓ Compiled successfully` or `Route (app)` table with all supplier routes listed.

- [ ] **Step 14: Commit**

```bash
git add src/app/supplier/
git commit -m "feat: expand supplier to full Next.js route tree (dashboard, orders, products, etc.)"
```
