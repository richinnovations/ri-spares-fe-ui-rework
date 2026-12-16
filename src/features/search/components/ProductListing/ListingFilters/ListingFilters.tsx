'use client';

import { Button, Checkbox, Icon } from '@/components/ui';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import type { FilterGroup, ListingFacets, ListingFilters as Filters } from '../../../types/listing.types';
import classes from './ListingFilters.module.scss';

const text = UI_TEXT.searchResults.listing;

const GROUPS: { key: FilterGroup; label: string }[] = [
  { key: 'makes', label: text.vehicleMake },
  { key: 'models', label: text.model },
  { key: 'years', label: text.year },
  { key: 'conditions', label: text.productCondition },
  { key: 'partTypes', label: text.partType },
];

export interface ListingFiltersProps {
  facets: ListingFacets;
  filters: Filters;
  onToggle: (group: FilterGroup, value: string) => void;
  onIncludeOutOfStock: (value: boolean) => void;
  onClearAll: () => void;
  /** Mobile drawer state; ignored by the desktop aside (always visible). */
  isDrawerOpen: boolean;
  onCloseDrawer: () => void;
}

/** Facet checkbox groups — desktop aside, mobile slide-in drawer. */
export function ListingFilters({
  facets,
  filters,
  onToggle,
  onIncludeOutOfStock,
  onClearAll,
  isDrawerOpen,
  onCloseDrawer,
}: ListingFiltersProps) {
  return (
    <>
      {isDrawerOpen && <button type="button" className={classes.backdrop} onClick={onCloseDrawer} aria-label="Close filters" />}
      <aside className={`${classes.root} ${isDrawerOpen ? classes.open : ''}`.trim()}>
        <header className={classes.header}>
          <h2 className={classes.title}>{text.filtersTitle}</h2>
          <button type="button" className={classes.close} onClick={onCloseDrawer} aria-label="Close filters">
            <Icon name="close" />
          </button>
        </header>

        <fieldset className={classes.group}>
          <legend className={classes.legend}>{text.availability}</legend>
          <Checkbox
            label={text.includeOutOfStock}
            checked={filters.includeOutOfStock}
            onChange={(e) => onIncludeOutOfStock(e.currentTarget.checked)}
          />
        </fieldset>

        {GROUPS.map(({ key, label }) =>
          facets[key].length > 0 ? (
            <fieldset key={key} className={classes.group}>
              <legend className={classes.legend}>{label}</legend>
              {facets[key].map((value) => (
                <Checkbox
                  key={value}
                  label={value}
                  checked={filters[key].includes(value)}
                  onChange={() => onToggle(key, value)}
                />
              ))}
            </fieldset>
          ) : null,
        )}

        <Button variant="ghost" onClick={onClearAll} className={classes.clear}>
          {text.clearAll}
        </Button>
      </aside>
    </>
  );
}
