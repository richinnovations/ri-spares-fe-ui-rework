'use client';

import { Icon, type IconName } from '@/components/ui';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import type { AccountTab } from '../../../types/account.types';
import styles from './AccountNav.module.scss';
import { useStoreLocale } from '@/providers/theme/ModuleThemeProvider';
const AR: Record<string, string> = { 'Overview':'نظرة عامة', 'Orders':'الطلبات', 'All Orders':'كل الطلبات', 'Track Orders':'تتبع الطلبات', 'Returns & Refunds':'الإرجاع والاسترداد', 'Quotes / RFQs':'عروض الأسعار', 'Account':'الحساب', 'Profile':'الملف الشخصي', 'Saved Cards':'البطاقات المحفوظة', 'Wallets/BNPL':'المحافظ والدفع الآجل', 'Addresses':'العناوين', 'Edit Profile':'تعديل الملف الشخصي', 'Reset Password':'إعادة تعيين كلمة المرور', 'My Garage':'مرآبي', 'Legal':'المعلومات القانونية', 'Logout':'تسجيل الخروج' };

const text = UI_TEXT.account.nav;

interface NavEntry {
  tab: AccountTab;
  label: string;
}

interface NavGroup {
  key: string;
  label: string;
  icon: IconName;
  /** Single-tab entries navigate directly; grouped entries render children. */
  tab?: AccountTab;
  children?: NavEntry[];
  danger?: boolean;
}

const ORDER_TABS: AccountTab[] = ['orders', 'tracking'];
const ACCOUNT_TABS: AccountTab[] = [
  'profile', 'saved-cards', 'wallets', 'addresses', 'edit-profile', 'reset-password',
];

const NAV: NavGroup[] = [
  { key: 'overview', label: text.overview, icon: 'dashboard', tab: 'overview' },
  {
    key: 'orders',
    label: text.orders,
    icon: 'box',
    children: [
      { tab: 'orders', label: text.allOrders },
      { tab: 'tracking', label: text.trackOrders },
    ],
  },
  { key: 'returns', label: text.returns, icon: 'undo', tab: 'returns' },
  { key: 'quotes', label: text.quotes, icon: 'fileInvoice', tab: 'quotes' },
  {
    key: 'account',
    label: text.accountGroup,
    icon: 'user',
    children: [
      { tab: 'profile', label: text.profile },
      { tab: 'saved-cards', label: text.savedCards },
      { tab: 'wallets', label: text.wallets },
      { tab: 'addresses', label: text.addresses },
      { tab: 'edit-profile', label: text.editProfile },
      { tab: 'reset-password', label: text.resetPassword },
    ],
  },
  { key: 'garage', label: text.garage, icon: 'car', tab: 'garage' },
  { key: 'legal', label: text.legal, icon: 'shield', tab: 'legal' },
];

export interface AccountNavProps {
  activeTab: AccountTab;
  onNavigate: (tab: AccountTab) => void;
  onLogout: () => void;
}

export function AccountNav({ activeTab, onNavigate, onLogout }: AccountNavProps) {
  const { locale } = useStoreLocale();
  const ar = locale === 'ar';
  const isGroupActive = (group: NavGroup): boolean =>
    group.tab === activeTab ||
    (group.key === 'orders' && ORDER_TABS.includes(activeTab)) ||
    (group.key === 'account' && ACCOUNT_TABS.includes(activeTab));

  return (
    <nav className={styles.root} aria-label={text.title}>
      {NAV.map((group) => (
        <div key={group.key} className={styles.group}>
          <button
            type="button"
            className={`${styles.item} ${isGroupActive(group) ? styles.itemActive : ''}`.trim()}
            aria-current={isGroupActive(group) ? 'page' : undefined}
            onClick={() => onNavigate(group.tab ?? group.children![0].tab)}
          >
            <Icon name={group.icon} size="sm" />
            <span>{ar ? (AR[group.label] ?? group.label) : group.label}</span>
          </button>

          {group.children && isGroupActive(group) && (
            <div className={styles.children}>
              {group.children.map((child) => (
                <button
                  key={child.tab}
                  type="button"
                  className={`${styles.child} ${activeTab === child.tab ? styles.childActive : ''}`.trim()}
                  aria-current={activeTab === child.tab ? 'page' : undefined}
                  onClick={() => onNavigate(child.tab)}
                >
                  {ar ? (AR[child.label] ?? child.label) : child.label}
                </button>
              ))}
            </div>
          )}
        </div>
      ))}

      <button type="button" className={`${styles.item} ${styles.logout}`} onClick={onLogout}>
        <Icon name="logout" size="sm" />
        <span>{ar ? 'تسجيل الخروج' : text.logout}</span>
      </button>
    </nav>
  );
}
