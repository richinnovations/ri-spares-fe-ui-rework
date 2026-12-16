'use client';

import { usePathname } from 'next/navigation';

// The footer is customer-module chrome: auth, supplier and admin routes bring
// their own shells, so it stays hidden there.
export function useFooter() {
  const pathname = usePathname();

  const hidden =
    pathname?.startsWith('/auth') ||
    pathname?.startsWith('/supplier') ||
    pathname?.startsWith('/admin');

  return { hidden: Boolean(hidden) };
}
