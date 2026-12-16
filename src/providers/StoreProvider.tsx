'use client';
import { useEffect } from 'react';
import { Provider } from 'react-redux';
import { store } from '@/store';
import { authHydrated } from '@/store/modules/auth/slice';
import { getSession } from '@/lib/api/auth';

/** One-time boot hydration: localStorage session → auth slice. */
function AuthBootstrap({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const session = getSession('customer');
    store.dispatch(
      authHydrated(session.loggedIn ? { name: session.name, email: session.email } : null),
    );
  }, []);
  return children;
}

export default function StoreProvider({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <AuthBootstrap>{children}</AuthBootstrap>
    </Provider>
  );
}
