'use client';

// Account shell logic — lifted verbatim from the legacy AccountLayout:
// tab state machine, ?tab= deep link, session guard, logout.

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getSession, clearSession } from '@/lib/api/auth';
import { useAppDispatch } from '@/store/hooks';
import { authLoggedOut } from '@/store/modules/auth/slice';
import { isDeepLinkTab, type AccountTab } from '../../types/account.types';

export function useAccountLayout() {
    const dispatch = useAppDispatch();
    const router = useRouter();
    const [activeTab, setActiveTab] = useState<AccountTab>('overview');
    const [userName, setUserName] = useState('User Name');
    const [userEmail, setUserEmail] = useState('');

    useEffect(() => {
        const query = new URLSearchParams(window.location.search);
        const tab = query.get('tab');
        if (isDeepLinkTab(tab)) {
            setActiveTab(tab);
        }

        const session = getSession('customer');
        if (!session.loggedIn) {
            router.push('/auth/login');
        } else {
            setUserName(session.name || 'User Name');
            setUserEmail(session.email || '');
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleLogout = () => {
        // Listener wipes cart/bookmarks; hard redirect resets the rest.
        dispatch(authLoggedOut());
        clearSession('customer');
        window.location.href = '/';
    };

    return { activeTab, setActiveTab, userName, userEmail, handleLogout };
}
