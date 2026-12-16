'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Container } from '@mantine/core';
import { Button, Icon, Thumb } from '@/components/ui';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import { useVehicleImage } from '@/features/shared/hooks/useVehicleImage';
import { useBrandSection } from './useBrandSection';
import styles from './BrandSection.module.scss';
import { useStoreLocale } from '@/providers/theme/ModuleThemeProvider';

/** Logo-less brands: try the resolver's make-level vehicle photo, else the car icon. */
function BrandFallback({ name }: { name: string }) {
  const { data } = useVehicleImage(name);
  if (!data?.thumb_url) return <Icon name="car" className={styles.logoFallback} title={name} />;
  return <Thumb src={data.thumb_url} alt={name} fallbackIcon="car" size={50} radius="base" />;
}

export default function BrandSection() {
  const { locale } = useStoreLocale();
  const ar = locale === 'ar';
  const { brands, viewportRef, scrollLeft, scrollRight, hasLogo, onLogoError } = useBrandSection();

  return (
    <section className={styles.section}>
      <Container size="xl">
        <h2 className={styles.title}>
          {ar ? 'ماركات ' : UI_TEXT.brandSection.titleStart}
          <span className={styles.titleHighlight}>{ar ? 'المركبات' : UI_TEXT.brandSection.titleHighlight}</span>
        </h2>

        <div className={styles.rail}>
          <Button
            variant="icon"
            className={`${styles.arrow} ${styles.arrowLeft}`}
            onClick={scrollLeft}
            aria-label="Scroll brands left"
          >
            <Icon name="chevronLeft" />
          </Button>
          <Button
            variant="icon"
            className={`${styles.arrow} ${styles.arrowRight}`}
            onClick={scrollRight}
            aria-label="Scroll brands right"
          >
            <Icon name="chevronRight" />
          </Button>

          <div className={`${styles.fade} ${styles.fadeLeft}`} />
          <div className={`${styles.fade} ${styles.fadeRight}`} />

          <div className={styles.viewport} ref={viewportRef}>
            {brands.map((brand) => (
              <div key={brand.name} className={styles.card}>
                {hasLogo(brand) ? (
                  <Image
                    src={brand.logo}
                    alt={brand.name}
                    width={100}
                    height={50}
                    className={styles.logo}
                    onError={() => onLogoError(brand.name)}
                  />
                ) : (
                  <BrandFallback name={brand.name} />
                )}
                <span className={styles.name}>{brand.name}</span>
              </div>
            ))}
          </div>
        </div>

        <div className={styles.viewAll}>
          <Link href="/#vehicle-search" className={styles.browseLink}>{ar ? 'ابحث عن قطع حسب المركبة ←' : 'Find parts by vehicle →'}</Link>
        </div>
      </Container>
    </section>
  );
}
