'use client';

import { Button, Icon, Select } from '@/components/ui';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import type { FilterChip, ListingSort } from '../../../types/listing.types';
import classes from './ListingHeader.module.scss';

const text = UI_TEXT.searchResults.listing;

const SORT_OPTIONS = [
  { value: 'best', label: text.sortBest },
  { value: 'price_asc', label: text.sortPriceAsc },
  { value: 'price_desc', label: text.sortPriceDesc },
];

export interface ListingHeaderProps {
  title: string;
  resultCount: number;
  chips: FilterChip[];
  sortOrder: ListingSort;
  onRemoveChip: (chip: FilterChip) => void;
  onClearAll: () => void;
  onSortChange: (sort: ListingSort) => void;
  onOpenFilters: () => void;
}

/** Title, count, removable active-filter chips and the sort control. */
export function ListingHeader({
  title,
  resultCount,
  chips,
  sortOrder,
  onRemoveChip,
  onClearAll,
  onSortChange,
  onOpenFilters,
}: ListingHeaderProps) {
  return (
    <header className={classes.root}>
      <div className={classes.heading}>
        <h1 className={classes.title}>{title}</h1>
        <p className={classes.count}>{text.found.replace('{count}', String(resultCount))}</p>
      </div>

      <div className={classes.controls}>
        {chips.length > 0 && (
          <ul className={classes.chips}>
            {chips.map((chip) => (
              <li key={`${chip.group}-${chip.value}`}>
                <button
                  type="button"
                  className={classes.chip}
                  onClick={() => onRemoveChip(chip)}
                  aria-label={`Remove filter ${chip.value}`}
                >
                  <Icon name="close" size="sm" />
                  {chip.value}
                </button>
              </li>
            ))}
            <li>
              <button type="button" className={classes.clearAll} onClick={onClearAll}>
                {text.clearAll}
              </button>
            </li>
          </ul>
        )}

        <div className={classes.actions}>
          <Button variant="secondary" leftIcon="filter" className={classes.filtersBtn} onClick={onOpenFilters}>
            {text.filtersTitle}
          </Button>
          <Select
            ariaLabel={text.sortLabel}
            options={SORT_OPTIONS}
            value={sortOrder}
            onChange={(v) => onSortChange(v as ListingSort)}
            size="sm"
          />
        </div>
      </div>
    </header>
  );
}
