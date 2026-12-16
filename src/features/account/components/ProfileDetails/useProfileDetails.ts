'use client';

// All profile-details logic, lifted VERBATIM from the legacy ProfileDetails
// component: view switching (profile / edit / password), the defaultView sync
// effect, the profile fetch, and the update submit with notifications.

import { useState, useEffect } from 'react';
import { notifications } from '@mantine/notifications';
import { customerService } from '@/features/customer/services/customerService';
import { UI_TEXT } from '@/features/shared/config/textConstants';

const text = UI_TEXT.account.profile;

export type ProfileView = 'profile' | 'edit' | 'password';

export interface ProfileFormState {
    fullName: string;
    email: string;
    phone: string;
    fax: string;
    country: string;
    state: string;
    city: string;
    code: string;
    address: string;
}

export function useProfileDetails(defaultView: ProfileView = 'edit') {
    const [view, setView] = useState<ProfileView>(defaultView);
    const [profile, setProfile] = useState<ProfileFormState>({ fullName: '', email: '', phone: '', fax: '', country: 'Saudi Arabia', state: '', city: '', code: '', address: '' });
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    // Legacy parity: the Mantine State/City selects were uncontrolled (their
    // choice was displayed but never submitted). The ui Select is controlled,
    // so this display-only selection state stands in for that behaviour.
    const [stateSelection, setStateSelection] = useState('');
    const [citySelection, setCitySelection] = useState('');

    useEffect(() => {
        setView(defaultView);
    }, [defaultView]);

    useEffect(() => {
        customerService.getProfile()
            .then((u) => setProfile((prev) => ({ ...prev, fullName: u.fullName || '', email: u.email || '', phone: u.phone || '' })))
            .catch(console.error)
            .finally(() => setLoading(false));
    }, []);

    const handleSubmit = async () => {
        setSubmitting(true);
        const payload = {
            fullName: profile.fullName.trim(),
            email: profile.email.trim(),
            phone: profile.phone.trim()
        };

        try {
            await customerService.updateProfile(payload);
            notifications.show({ title: text.notify.successTitle, message: text.notify.successMessage, color: 'green' });
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : text.notify.errorFallback;
            notifications.show({ title: text.notify.errorTitle, message: msg, color: 'red' });
        } finally {
            setSubmitting(false);
        }
    };

    return {
        view,
        setView,
        profile,
        setProfile,
        loading,
        submitting,
        handleSubmit,
        stateSelection,
        setStateSelection,
        citySelection,
        setCitySelection,
    };
}
