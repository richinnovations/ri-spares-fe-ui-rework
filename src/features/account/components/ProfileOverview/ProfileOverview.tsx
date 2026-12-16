'use client';

import { Icon, type IconName, Button } from '@/components/ui';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import type { AccountTab } from '../../types/account.types';
import styles from './ProfileOverview.module.scss';
import { useStoreLocale } from '@/providers/theme/ModuleThemeProvider';
const AR: Record<string, string> = { 'Orders':'الطلبات', 'My Garage':'مرآبي', 'Saved Parts':'القطع المحفوظة', 'Saved Cards':'البطاقات المحفوظة', 'Wallets/BNPL':'المحافظ والدفع الآجل', 'Addresses':'العناوين', 'Profile Details':'بيانات الملف الشخصي', 'Check your order status':'تحقق من حالة طلبك', 'View saved vehicles and add more':'عرض مركباتك المحفوظة وإضافة مركبات', 'Affiliate Bonus':'مكافأة الشركاء', 'Save your card for faster checkouts':'احفظ بطاقتك لتسريع الدفع', 'View your saved wallets and BNPL':'عرض المحافظ وطرق الدفع الآجل', 'Saved addresses for a hassle-free checkout':'عناوين محفوظة لتسهيل الطلب', 'Change your profile details':'تغيير بيانات ملفك الشخصي' };

const text = UI_TEXT.account.overview;

interface OverviewCardConfig {
  icon: IconName;
  title: string;
  description: string;
  tab?: AccountTab;
}

const CARDS: OverviewCardConfig[] = [
  { icon: 'box', title: text.cards.orders.title, description: text.cards.orders.desc, tab: 'orders' },
  { icon: 'car', title: text.cards.garage.title, description: text.cards.garage.desc, tab: 'garage' },
  { icon: 'bookmark', title: text.cards.savedParts.title, description: text.cards.savedParts.desc },
  { icon: 'creditCard', title: text.cards.savedCards.title, description: text.cards.savedCards.desc },
  { icon: 'wallet', title: text.cards.wallets.title, description: text.cards.wallets.desc },
  { icon: 'location', title: text.cards.addresses.title, description: text.cards.addresses.desc },
  { icon: 'user', title: text.cards.profile.title, description: text.cards.profile.desc, tab: 'profile' },
];

export interface ProfileOverviewProps {
  userName: string;
  userEmail: string;
  onNavigate?: (tab: AccountTab) => void;
}

export default function ProfileOverview({ userName, userEmail, onNavigate }: ProfileOverviewProps) {
  const { locale } = useStoreLocale();
  const ar = locale === 'ar';
  return (
    <div className={styles.root}>
      <header className={styles.banner}>
        <div className={styles.identity}>
          <span className={styles.avatar}>
            <Icon name="user" size="lg" />
          </span>
          <div>
            <h2 className={styles.name}>{userName}</h2>
            <p className={styles.email}>{userEmail || 'User Email'}</p>
          </div>
        </div>
        <Button variant="primary" onClick={() => onNavigate?.('edit-profile')}>
          {ar ? 'تعديل الملف الشخصي' : text.editProfile}
        </Button>
      </header>

      <div className={styles.grid}>
        {CARDS.map((card) => (
          <button
            key={card.title}
            type="button"
            className={styles.card}
            onClick={card.tab ? () => onNavigate?.(card.tab as AccountTab) : undefined}
          >
            <span className={styles.cardIcon}>
              <Icon name={card.icon} />
            </span>
            <span className={styles.cardTitle}>{ar ? (AR[card.title] ?? card.title) : card.title}</span>
            <span className={styles.cardDesc}>{ar ? (AR[card.description] ?? card.description) : card.description}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
