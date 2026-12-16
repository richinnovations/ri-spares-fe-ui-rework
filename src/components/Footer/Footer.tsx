'use client';

import Link from 'next/link';
import { Container } from '@mantine/core';
import { Icon, type IconName } from '@/components/ui';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import { useFooter } from './useFooter';
import styles from './Footer.module.scss';
import { useStoreLocale } from '@/providers/theme/ModuleThemeProvider';
const AR_LABELS: Record<string, string> = { Shop: 'التسوق', Support: 'الدعم', Legal: 'المعلومات القانونية', 'Browse Parts': 'تصفح القطع', 'Featured Categories': 'الفئات المميزة', 'New Arrivals': 'وصل حديثاً', 'Direct VIN Search': 'البحث برقم الهيكل', 'Help Center': 'مركز المساعدة', 'Order Status': 'حالة الطلب', 'Shipping & Returns': 'الشحن والإرجاع', 'Contact Us': 'اتصل بنا', 'Privacy Policy': 'سياسة الخصوصية', 'Terms of Service': 'شروط الخدمة', 'Cookie Policy': 'سياسة ملفات الارتباط', Sitemap: 'خريطة الموقع' };

const SOCIAL_LINKS: { name: IconName; label: string }[] = [
  { name: 'facebook', label: 'Facebook' },
  { name: 'twitter', label: 'Twitter' },
  { name: 'instagram', label: 'Instagram' },
  { name: 'linkedin', label: 'LinkedIn' },
];

// Bottom-bar legal shortcuts mirror the Legal section (Privacy, Terms, Sitemap).
const LEGAL_SECTION = UI_TEXT.footer.sections[2];
const BOTTOM_LEGAL_LINKS = [
  LEGAL_SECTION.links[0],
  LEGAL_SECTION.links[1],
  LEGAL_SECTION.links[3],
];

export default function Footer() {
  const { hidden } = useFooter();
  const { locale } = useStoreLocale();
  const ar = locale === 'ar';

  if (hidden) return null;

  return (
    <footer className={styles.root}>
      <Container size="xl">
        <div className={styles.grid}>
          <div className={styles.brand}>
            <p className={styles.company}>{UI_TEXT.footer.company}</p>
            <p className={styles.tagline}>{ar ? 'منصة للبحث عن قطع غيار المركبات والعثور على القطع المناسبة.' : UI_TEXT.footer.tagline}</p>
            <div className={styles.social}>
              {SOCIAL_LINKS.map((social) => (
                <a key={social.name} href="#" className={styles.socialLink} aria-label={social.label}>
                  <Icon name={social.name} />
                </a>
              ))}
            </div>
          </div>

          {UI_TEXT.footer.sections.map((section) => (
            <div key={section.title}>
              <h3 className={styles.sectionTitle}>{ar ? AR_LABELS[section.title] : section.title}</h3>
              <ul className={styles.linkList}>
                {section.links.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className={styles.link}>
                      {ar ? AR_LABELS[link.label] : link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className={styles.bottom}>
          <p className={styles.copyright}>{ar ? '© 2026 PartLogiq. جميع الحقوق محفوظة.' : UI_TEXT.footer.copyright}</p>
          <div className={styles.legalLinks}>
            {BOTTOM_LEGAL_LINKS.map((link) => (
              <a key={link.label} href="#" className={styles.legalLink}>
                {ar ? AR_LABELS[link.label] : link.label}
              </a>
            ))}
          </div>
        </div>
      </Container>
    </footer>
  );
}
