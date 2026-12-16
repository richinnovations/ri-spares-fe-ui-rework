'use client';

import { MantineProvider } from '@mantine/core';
import { createContext, useContext, useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Notifications } from '@mantine/notifications';
import '@mantine/notifications/styles.css';
import '@/styles/theme.css';
import { moduleThemes, type ModuleName } from './themes';

type Locale = 'en' | 'ar';
const LocaleContext = createContext<{ locale: Locale; setLocale: (locale: Locale) => void }>({ locale: 'en', setLocale: () => {} });
export const useStoreLocale = () => useContext(LocaleContext);

interface ModuleThemeProviderProps {
  /** Which module's theme to apply (Mantine palette + --pl-* colour tokens). */
  module: ModuleName;
  /** Render the global Notifications portal. Set on the root (customer) provider only. */
  withNotifications?: boolean;
  children: React.ReactNode;
}

/**
 * Applies a module's theme to its subtree: a Mantine theme (brand palette) plus a
 * `data-module` wrapper that switches the --pl-* colour tokens. Customer is applied
 * at the root; admin/supplier nest their own provider, which overrides both the
 * Mantine theme and the CSS tokens for their pages.
 */
export function ModuleThemeProvider({
  module,
  withNotifications = false,
  children,
}: ModuleThemeProviderProps) {
  const pathname = usePathname();
  const [locale, updateLocale] = useState<Locale>('en');
  const setLocale = (next: Locale) => { updateLocale(next); window.localStorage.setItem('store-locale', next); };
  useEffect(() => {
    if (module !== 'customer') return;
    const saved = window.localStorage.getItem('store-locale');
    // Restore the browser preference after hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (saved === 'ar') updateLocale('ar');
  }, [module]);
  useEffect(() => {
    if (module !== 'customer') return;
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr';

  }, [locale, module]);

  return (
    <LocaleContext.Provider value={{ locale, setLocale }}>
    <MantineProvider theme={moduleThemes[module]}>
      {withNotifications && <Notifications position="top-right" zIndex={1000} />}
      <div data-module={module}>
        {module === 'customer' && pathname?.startsWith('/auth') && (
          <button type="button" className="auth-language-switch" onClick={() => setLocale(locale === 'en' ? 'ar' : 'en')} aria-label={locale === 'en' ? 'Switch to Arabic' : 'Switch to English'}>
            {locale === 'en' ? '🌐 العربية / AR' : '🌐 English / EN'}
          </button>
        )}
        {children}
      </div>
    </MantineProvider>
    </LocaleContext.Provider>
  );
}
