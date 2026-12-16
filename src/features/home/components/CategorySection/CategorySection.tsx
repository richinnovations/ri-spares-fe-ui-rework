'use client';

import { Container } from '@mantine/core';
import { Button, Chip, Skeleton, Tag, Thumb } from '@/components/ui';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import { useCategorySection } from './useCategorySection';
import styles from './CategorySection.module.scss';
import { useStoreLocale } from '@/providers/theme/ModuleThemeProvider';
const AR_CATEGORIES: Record<string, string> = { Filters: 'الفلاتر', Bearings: 'المحامل', 'Brake System': 'نظام الفرامل', Engine: 'المحرك', 'Clutch System': 'نظام القابض' };

const SKELETON_COUNT = 10;

export default function CategorySection() {
  const { locale } = useStoreLocale();
  const ar = locale === 'ar';
  const {
    viewMode,
    showToggle,
    setViewMode,
    isLoading,
    tiles,
    emptyGarageMessage,
    degradedNote,
    openAllCategories,
  } = useCategorySection();

  return (
    <section className={styles.section}>
      <Container size="xl">
        <div className={styles.header}>
          <h2 className={styles.title}>
            {ar ? 'تصفح حسب ' : UI_TEXT.categoryBar.titleStart}
            <span className={styles.titleHighlight}>{ar ? 'الفئة' : UI_TEXT.categoryBar.titleHighlight}</span>
          </h2>

          {showToggle && (
            <div className={styles.toggle}>
              <Chip
                label={UI_TEXT.categoryBar.toggleGarage}
                leftIcon="carSide"
                active={viewMode === 'garage'}
                onClick={() => setViewMode('garage')}
              />
              <Chip
                label={UI_TEXT.categoryBar.toggleAll}
                leftIcon="gears"
                active={viewMode === 'market'}
                onClick={() => setViewMode('market')}
              />
            </div>
          )}
        </div>

        {degradedNote && <p className={styles.degradedNote}>{degradedNote}</p>}

        {emptyGarageMessage ? (
          <p className={styles.emptyState}>{emptyGarageMessage}</p>
        ) : (
          <div className={styles.grid}>
            {isLoading
              ? Array.from({ length: SKELETON_COUNT }).map((_, index) => (
                  <Skeleton key={index} className={styles.skeletonCard} />
                ))
              : tiles.map((tile) => (
                  <button
                    key={tile.key}
                    type="button"
                    className={styles.card}
                    onClick={tile.onClick}
                  >
                    <Thumb
                      src={tile.imageUrl}
                      alt={tile.name}
                      fallbackIcon={tile.icon}
                      iconSize="lg"
                      radius="lg"
                      className={styles.cardImage}
                    />
                    <span className={styles.cardLabel}>{ar ? (AR_CATEGORIES[tile.name] ?? tile.name) : tile.name}</span>
                    {tile.categoryCount != null && (
                      <span className={styles.cardStock}>
                        {tile.categoryCount} {tile.categoryCount === 1 ? 'category' : 'categories'}
                      </span>
                    )}
                    {tile.fitCount != null && (
                      <Tag
                        label={UI_TEXT.categoryBar.fitsVehicles(tile.fitCount)}
                        tone="primary"
                        className={styles.cardTag}
                      />
                    )}
                  </button>
                ))}
          </div>
        )}

        <div className={styles.viewAll}>
          <Button variant="primary" onClick={openAllCategories}>
            {ar ? 'عرض كل الفئات' : UI_TEXT.categoryBar.viewAll}
          </Button>
        </div>
      </Container>
    </section>
  );
}
