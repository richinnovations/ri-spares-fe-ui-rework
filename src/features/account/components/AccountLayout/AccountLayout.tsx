'use client';

import { Container } from '@mantine/core';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import { AccountNav } from './AccountNav';
import { useAccountLayout } from './useAccountLayout';
import styles from './AccountLayout.module.scss';
import { useStoreLocale } from '@/providers/theme/ModuleThemeProvider';

// Tab panels — flat legacy files are re-pointed to folders as each migrates.
import ProfileOverview from '../ProfileOverview';
import OrdersList from '../OrdersList';
import OrderTracking from '../OrderTracking';
import ProfileDetails from '../ProfileDetails';
import GarageTab from '@/features/garage/components/GarageTab';
import QuotesList from '../QuotesList';
import AddressesList from '../AddressesList';
import ReturnsAndRefunds from '../ReturnsAndRefunds';

export default function AccountLayout() {
    const { locale } = useStoreLocale();
    const { activeTab, setActiveTab, userName, userEmail, handleLogout } = useAccountLayout();

    const renderContent = () => {
        switch (activeTab) {
            case 'overview':       return <ProfileOverview userName={userName} userEmail={userEmail} onNavigate={setActiveTab} />;
            case 'orders':         return <OrdersList />;
            case 'tracking':       return <OrderTracking />;
            case 'returns':        return <ReturnsAndRefunds />;
            case 'profile':        return <ProfileDetails defaultView="profile" />;
            case 'edit-profile':   return <ProfileDetails defaultView="edit" />;
            case 'reset-password': return <ProfileDetails defaultView="password" />;
            case 'quotes':         return <QuotesList />;
            case 'garage':         return <GarageTab />;
            case 'addresses':      return <AddressesList />;
            default:               return <ProfileOverview userName={userName} userEmail={userEmail} onNavigate={setActiveTab} />;
        }
    };

    return (
        <div className={styles.page}>
            <Container size="xl">
                <div className={styles.layout}>
                    <aside className={styles.sidebar}>
                        <h1 className={styles.title}>{locale === 'ar' ? 'حسابي' : UI_TEXT.account.nav.title}</h1>
                        <p className={styles.userName}>{userName}</p>
                        <AccountNav activeTab={activeTab} onNavigate={setActiveTab} onLogout={handleLogout} />
                    </aside>

                    <section className={styles.panel}>{renderContent()}</section>
                </div>
            </Container>
        </div>
    );
}
