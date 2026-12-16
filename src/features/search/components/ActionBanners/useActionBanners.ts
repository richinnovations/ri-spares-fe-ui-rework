'use client';

import { useRouter, usePathname } from 'next/navigation';

export type SearchBannerMode = 'vin' | 'semantic';

export function useActionBanners() {
  const router = useRouter();
  const pathname = usePathname();

  const openMode = (mode: SearchBannerMode) => {
    if (pathname === '/') {
      // Already on the homepage: hand the mode to the hero search via event.
      window.dispatchEvent(new CustomEvent('set-search-mode', { detail: { mode } }));
    } else {
      router.push(`/?mode=${mode}`);
    }
  };

  return { openMode };
}
