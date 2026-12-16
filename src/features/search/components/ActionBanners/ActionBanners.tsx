'use client';

import { Container } from '@mantine/core';
import { Button } from '@/components/ui';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import { useActionBanners, type SearchBannerMode } from './useActionBanners';
import styles from './ActionBanners.module.scss';
import { useStoreLocale } from '@/providers/theme/ModuleThemeProvider';

interface BannerConfig {
  mode: SearchBannerMode;
  className: string;
  title: string;
  desc: string;
  button: string;
}

const BANNERS: BannerConfig[] = [
  {
    mode: 'vin',
    className: styles.bannerVin,
    title: UI_TEXT.actionBanners.vin.title,
    desc: UI_TEXT.actionBanners.vin.desc,
    button: UI_TEXT.actionBanners.vin.button,
  },
  {
    mode: 'semantic',
    className: styles.bannerAi,
    title: UI_TEXT.actionBanners.ai.title,
    desc: UI_TEXT.actionBanners.ai.desc,
    button: UI_TEXT.actionBanners.ai.button,
  },
];

export default function ActionBanners() {
  const { openMode } = useActionBanners();
  const { locale } = useStoreLocale();
  const ar = locale === 'ar';

  return (
    <section className={styles.section}>
      <Container size="xl">
        <div className={styles.grid}>
          {BANNERS.map((banner) => (
            <div
              key={banner.mode}
              className={`${styles.banner} ${banner.className}`}
            >
              <h2 className={styles.bannerTitle}>{ar ? (banner.mode === 'vin' ? 'ابحث برقم الهيكل' : 'البحث الذكي') : banner.title}</h2>
              <p className={styles.bannerText}>{ar ? (banner.mode === 'vin' ? 'استخدم رقم الهيكل للعثور على القطع المناسبة لمركبتك.' : 'صف القطعة أو المشكلة بكلماتك وسنساعدك في البحث.') : banner.desc}</p>
              <Button
                variant="secondary"
                className={styles.bannerButton}
                onClick={(event) => {
                  event.stopPropagation();
                  openMode(banner.mode);
                }}
              >
                {ar ? (banner.mode === 'vin' ? 'البحث برقم الهيكل' : 'جرّب البحث الذكي') : banner.button}
              </Button>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
