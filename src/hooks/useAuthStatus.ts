'use client';

import { useSyncExternalStore } from 'react';
import { useAppSelector } from '@/store/hooks';
import { selectAuthReady, selectIsLoggedIn } from '@/store/modules/auth/slice';
import { getSession } from '@/lib/api/auth';
import { type ModuleKey } from '@/lib/auth/modules';

const emptySubscribe = () => () => {};

/**
 * Reads a single module's session for UI that reflects login state.
 * Customer login state comes from the Redux auth slice (single runtime source,
 * reacts to login/logout without a remount); supplier/admin portals read their
 * module-scoped localStorage sessions via useSyncExternalStore (SSR-safe).
 */
export function useAuthStatus(module: ModuleKey = 'customer') {
    const authReady = useAppSelector(selectAuthReady);
    const isCustomerLoggedIn = useAppSelector(selectIsLoggedIn);

    const portalLoggedIn = useSyncExternalStore(
        emptySubscribe,
        () => (module === 'customer' ? false : getSession(module).loggedIn),
        () => false,
    );

    if (module === 'customer') {
        return {
            isLoggedIn: isCustomerLoggedIn,
            userType: isCustomerLoggedIn ? ('customer' as ModuleKey) : null,
            loading: !authReady,
        };
    }
    return {
        isLoggedIn: portalLoggedIn,
        userType: portalLoggedIn ? module : null,
        loading: false,
    };
}
