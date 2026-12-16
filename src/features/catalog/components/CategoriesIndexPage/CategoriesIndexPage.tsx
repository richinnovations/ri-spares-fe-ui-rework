'use client';

import { Alert, Button, Skeleton, Thumb } from '@/components/ui';
import { EmptyState } from '@/features/search/components/ProductListing/EmptyState';
import { UI_TEXT } from '@/features/shared/config/textConstants';
// Reuses CategorySection's tile/grid visual rather than duplicating it.
import tileStyles from '@/features/home/components/CategorySection/CategorySection.module.scss';
import { useCategoriesIndexPage } from './useCategoriesIndexPage';
import classes from './CategoriesIndexPage.module.scss';
import { useStoreLocale } from '@/providers/theme/ModuleThemeProvider';

const text = UI_TEXT.categoriesIndex;
const SKELETON_COUNT = 15;

export default function CategoriesIndexPage() {
  const vm = useCategoriesIndexPage();
  const { locale } = useStoreLocale();
  const ar = locale === 'ar';

  return (
    <div className={classes.page}>
      <h1 className={classes.title}>{ar ? 'فئات قطع الغيار' : text.title}</h1>

      {vm.isLoading && (
        <div className={tileStyles.grid} aria-hidden="true">
          {Array.from({ length: SKELETON_COUNT }).map((_, index) => (
            <Skeleton key={index} className={tileStyles.skeletonCard} />
          ))}
        </div>
      )}

      {!vm.isLoading && vm.isError && (
        <Alert tone="error">
          <p className={classes.errorText}>{ar ? 'تعذر تحميل الفئات.' : text.error.title}</p>
          <Button variant="secondary" onClick={() => vm.refetch()}>
            {ar ? 'حاول مجدداً' : text.error.retry}
          </Button>
        </Alert>
      )}

      {!vm.isLoading && !vm.isError && vm.isEmpty && (
        <EmptyState icon="box" title={ar ? 'لا توجد فئات متاحة حالياً' : text.empty} />
      )}

      {!vm.isLoading &&
        !vm.isError &&
        vm.groups.map((group) => (
          <section key={group.key} id={`group-${group.key}`} className={classes.group}>
            <div className={classes.groupHeader}>
              <Thumb
                src={group.imageUrl}
                alt=""
                fallbackIcon={group.icon}
                size={44}
                radius="base"
              />
              <div className={classes.groupHeading}>
                <h2 className={classes.groupTitle}>{group.groupName}</h2>
                <span className={classes.groupMeta}>
                  {group.categoryCount} {ar ? 'فئة' : (group.categoryCount === 1 ? 'category' : 'categories')}
                </span>
              </div>
            </div>
            <div className={tileStyles.grid}>
              {group.tiles.map((tile) => (
                <button
                  key={tile.key}
                  type="button"
                  className={tileStyles.card}
                  onClick={tile.onClick}
                >
                  <Thumb
                    src={tile.imageUrl}
                    alt={tile.name}
                    fallbackIcon={tile.icon}
                    iconSize="lg"
                    radius="lg"
                    className={tileStyles.cardImage}
                  />
                  <span className={tileStyles.cardLabel}>{tile.name}</span>
                </button>
              ))}
            </div>
          </section>
        ))}
    </div>
  );
}
