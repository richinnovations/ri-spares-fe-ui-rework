'use client';

// Thin renderer over useCategoryPartsPage's view-model — one query per category,
// sliced client-side by the garage-vehicle fitment chip (no refetch on chip change).

import { Alert, Button, Checkbox, Select, type SelectOption } from '@/components/ui';
import { EmptyState } from '@/features/search/components/ProductListing/EmptyState';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import { GarageVehicleFilterBar } from '../GarageVehicleFilterBar';
import { PartsGrid } from './PartsGrid';
import { useCategoryPartsPage, type CategorySort } from './useCategoryPartsPage';
import classes from './CategoryPartsPage.module.scss';
import { useStoreLocale } from '@/providers/theme/ModuleThemeProvider';

const text = UI_TEXT.categoryParts;
const SKELETON_COUNT = 8;

const SORT_OPTIONS: SelectOption[] = [
  { value: 'best', label: text.sortBest },
  { value: 'price_asc', label: text.sortPriceAsc },
  { value: 'price_desc', label: text.sortPriceDesc },
];

export default function CategoryPartsPage() {
  const vm = useCategoryPartsPage();
  const { locale } = useStoreLocale();
  const ar = locale === 'ar';

  return (
    <div className={classes.page}>
      <header className={classes.header}>
        <div className={classes.heading}>
          <h1 className={classes.title}>{vm.categoryName}</h1>
          <div className={classes.meta}>
            {vm.groupName && <span className={classes.groupName}>{vm.groupName}</span>}
            {vm.counts && <span className={classes.count}>{ar ? `${vm.counts.inStock} متوفر` : text.inStockSuffix(vm.counts.inStock)}</span>}
          </div>
        </div>

        <div className={classes.controls}>
          <Checkbox
            label={ar ? 'إظهار القطع غير المتوفرة' : text.includeOutOfStock}
            checked={vm.includeOutOfStock}
            onChange={(e) => vm.setIncludeOutOfStock(e.currentTarget.checked)}
          />
          <Select
            ariaLabel={ar ? 'ترتيب' : text.sortLabel}
            options={ar ? [{ value: 'best', label: 'الأكثر تطابقاً' }, { value: 'price_asc', label: 'السعر: من الأقل إلى الأعلى' }, { value: 'price_desc', label: 'السعر: من الأعلى إلى الأقل' }] : SORT_OPTIONS}
            value={vm.sort}
            onChange={(v) => vm.setSort(v as CategorySort)}
            size="sm"
          />
        </div>
      </header>

      {vm.showFilterBar && (
        <GarageVehicleFilterBar
          value={vm.vehicleFilter}
          onChange={vm.setVehicleFilter}
          vehicles={vm.vehicleOptions}
          showFittingChip={vm.showFittingChip}
        />
      )}

      {!vm.isLoading && !vm.isError && vm.isEstimatedFit && (
        <Alert tone="info">{ar ? 'المطابقة تقديرية. تحقق من التوافق في صفحة القطعة.' : text.estimatedFit}</Alert>
      )}

      {vm.isLoading && (
        <div className={classes.grid} aria-hidden="true">
          {Array.from({ length: SKELETON_COUNT }).map((_, index) => (
            <div key={index} className={classes.skeletonTile} />
          ))}
        </div>
      )}

      {!vm.isLoading && vm.isError && (
        <Alert tone="error">
          <p className={classes.errorText}>{ar ? 'تعذر تحميل القطع.' : text.error.title}</p>
          <Button variant="secondary" onClick={() => vm.refetch()}>
            {ar ? 'حاول مجدداً' : text.error.retry}
          </Button>
        </Alert>
      )}

      {!vm.isLoading && !vm.isError && vm.isEmptyCategory && (
        <EmptyState icon="box" title={ar ? 'لا توجد قطع في هذه الفئة حالياً' : text.empty.category}>
          <Button variant="primary" onClick={vm.goToCategories}>
            {ar ? 'تصفح الفئات' : text.empty.browseAll}
          </Button>
        </EmptyState>
      )}

      {!vm.isLoading && !vm.isError && !vm.isEmptyCategory && vm.isEmptyAfterFilter && (
        <EmptyState icon="filter" title={ar ? 'لا توجد قطع تطابق هذه المرشحات' : text.empty.filtered}>
          <Button variant="secondary" onClick={vm.clearFilters}>
            {ar ? 'مسح المرشحات' : text.empty.clearFilters}
          </Button>
        </EmptyState>
      )}

      {!vm.isLoading && !vm.isError && !vm.isEmptyCategory && !vm.isEmptyAfterFilter && (
        <PartsGrid
          cards={vm.cards}
          showFitTags={vm.showFilterBar}
          onOpen={vm.openPart}
          onAddToCart={vm.addToCart}
        />
      )}
    </div>
  );
}
