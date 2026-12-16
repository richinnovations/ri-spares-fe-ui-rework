'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Button, Chip, Icon, Surface, Tag, TextInput } from '@/components/ui';
import { qk } from '@/lib/api/queryKeys';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import { searchService } from '../../../services/searchService';
import type { VinSearchResult } from '../../../types/searchTypes';
import classes from './VinGuidedFallback.module.scss';

const text = UI_TEXT.searchResults.listing;

export interface VinGuidedFallbackProps {
  vehicle: VinSearchResult;
  fallbackVin: string;
  onSearchParts: (query: string) => void;
}

/**
 * VIN resolved but no parts yet: show the identified vehicle and guide the
 * user into a parts search. Suggestion chips come from the live
 * popular-searches endpoint — real data, not a hardcoded category grid.
 */
export function VinGuidedFallback({ vehicle, fallbackVin, onSearchParts }: VinGuidedFallbackProps) {
  const [query, setQuery] = useState('');

  const { data: popular = [] } = useQuery({
    queryKey: qk.search.popular(6),
    queryFn: () => searchService.getPopularSearches(6),
    staleTime: Infinity,
    retry: 1,
    meta: { suppressGlobalError: true },
  });

  const submit = () => {
    if (!query.trim()) return;
    onSearchParts(query);
    setQuery('');
  };

  const vehicleTitle = [vehicle.yearFrom, vehicle.makeName, vehicle.modelName, vehicle.engineCode]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classes.root}>
      <Surface radius="xl" withBorder padding="lg" className={classes.vehicleCard}>
        <Tag label={text.exactVehicleMatch} tone="success" />
        <div className={classes.vehicleRow}>
          <span className={classes.vehicleIcon}>
            <Icon name="carSide" size="lg" />
          </span>
          <div>
            <h2 className={classes.vehicleTitle}>{vehicleTitle}</h2>
            {(vehicle.vin || fallbackVin) && (
              <p className={classes.vin}>VIN: {vehicle.vin || fallbackVin}</p>
            )}
          </div>
        </div>
      </Surface>

      <Surface radius="xl" withBorder padding="lg" className={classes.searchCard}>
        <h3 className={classes.searchTitle}>{text.guidedSearchTitle}</h3>
        <form
          className={classes.searchRow}
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <TextInput
            label={text.guidedSearchTitle}
            placeholder={text.guidedSearchPlaceholder}
            value={query}
            onChange={(e) => setQuery(e.currentTarget.value)}
            className={classes.searchInput}
          />
          <Button type="submit" leftIcon="search" className={classes.searchBtn}>
            Search
          </Button>
        </form>
        {popular.length > 0 && (
          <div className={classes.popular}>
            <span className={classes.popularLabel}>{text.guidedPopularTitle}</span>
            <div className={classes.popularChips}>
              {popular.map((p) => (
                <Chip key={p} label={p} variant="regular" onClick={() => onSearchParts(p)} />
              ))}
            </div>
          </div>
        )}
      </Surface>
    </div>
  );
}
