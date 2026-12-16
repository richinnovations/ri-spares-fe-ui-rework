'use client';

// Thin orchestrator for the search results / product listing route. All data
// and orchestration come from Redux via useProductListing; this file only maps
// listing states to sections. State gating mirrors the legacy page exactly.

import { Alert, GearLoader } from '@/components/ui';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import SearchRefinementModal from '../SearchRefinementModal';
import { VehicleCarousel } from '../VehicleCarousel';
import { EmptyState } from './EmptyState';
import { SessionEndedPanel } from './SessionEndedPanel';
import { ExactMatchCard } from './ExactMatchCard';
import { ListingFilters } from './ListingFilters';
import { ListingHeader } from './ListingHeader';
import { SectionRow } from './SectionRow';
import { VinGuidedFallback } from './VinGuidedFallback';
import { useProductListing } from './useProductListing';
import type { ListingCard } from '../../types/listing.types';
import classes from './ProductListingPage.module.scss';

const text = UI_TEXT.searchResults;

export interface ProductListingPageProps {
  onProductClick: (product: ListingCard['source']) => void;
  onSearch?: (query: string, mode: string, sessionToken?: string, vc?: string) => void;
}

export default function ProductListingPage({ onProductClick, onSearch }: ProductListingPageProps) {
  const vm = useProductListing({ onSearch });
  const openCard = (card: ListingCard) => onProductClick(card.source);

  const sessionEnded = vm.status === 'SESSION_ENDED';
  const showGuidedFallback =
    vm.status !== 'LOADING' && !sessionEnded && vm.vehicleMatches.length > 0 && !vm.hasPrimaries;
  const showSections = vm.status !== 'LOADING' && !sessionEnded && vm.hasPrimaries;
  const showNoResults =
    vm.status !== 'LOADING' &&
    vm.status !== 'FAILED' &&
    !sessionEnded &&
    !vm.hasPrimaries &&
    vm.vehicleMatches.length === 0;

  return (
    <div className={classes.page}>
      {vm.status === 'LOADING' && (
        <div className={classes.loading}>
          <GearLoader size="lg" label="Searching parts" />
        </div>
      )}

      {vm.status === 'FAILED' && (
        <Alert tone="error">{text.noResults.title}</Alert>
      )}

      {sessionEnded && (
        <SessionEndedPanel
          message={vm.terminalMessage}
          aiAssist={vm.aiAssist}
          onStartNew={vm.startNewSearch}
        />
      )}

      {vm.status === 'NEED_MORE_INFO' &&
        vm.clarification &&
        vm.mode !== 'part' &&
        !vm.refineDismissed && (
          <SearchRefinementModal
            isOpen
            onClose={vm.dismissRefine}
            onRefine={vm.handleRefine}
            onPickVehicle={vm.pickVehicleCandidate}
          />
        )}

      {showGuidedFallback && (
        <VinGuidedFallback
          vehicle={vm.vehicleMatches[0]}
          fallbackVin={vm.query}
          onSearchParts={vm.performVinPartsSearch}
        />
      )}

      {showSections && (
        <>
          <VehicleCarousel vehicleMatches={vm.vehicleMatches} status={vm.status} />
          <ListingHeader
            title={text.titles.results.replace('{query}', vm.displayTitle)}
            resultCount={vm.resultCount}
            chips={vm.chips}
            sortOrder={vm.sortOrder}
            onRemoveChip={(chip) => vm.removeChip(chip.group, chip.value)}
            onClearAll={vm.clearAllFilters}
            onSortChange={vm.setSort}
            onOpenFilters={vm.openFilters}
          />
          <div className={classes.layout}>
            <ListingFilters
              facets={vm.facets}
              filters={vm.filters}
              onToggle={vm.toggleFilter}
              onIncludeOutOfStock={vm.setIncludeOutOfStock}
              onClearAll={vm.clearAllFilters}
              isDrawerOpen={vm.isFilterDrawerOpen}
              onCloseDrawer={vm.closeFilters}
            />
            <div className={classes.sections}>
              {vm.sections.exactMatch ? (
                <ExactMatchCard
                  card={vm.sections.exactMatch}
                  onOpen={openCard}
                  onAddToCart={vm.addToCart}
                />
              ) : (
                vm.rawSections.exactMatch && (
                  <p className={classes.heroFiltered}>{text.listing.filteredOut}</p>
                )
              )}
              <SectionRow
                title={text.listing.sections.compatible}
                cards={vm.sections.compatible}
                rawCount={vm.rawSections.compatible.length}
                onOpen={openCard}
                onAddToCart={vm.addToCart}
              />
              <SectionRow
                title={text.listing.sections.oemEquivalents}
                cards={vm.sections.oemEquivalents}
                rawCount={vm.rawSections.oemEquivalents.length}
                onOpen={openCard}
                onAddToCart={vm.addToCart}
              />
              <SectionRow
                title={text.listing.sections.aftermarket}
                cards={vm.sections.aftermarket}
                rawCount={vm.rawSections.aftermarket.length}
                onOpen={openCard}
                onAddToCart={vm.addToCart}
              />
            </div>
          </div>
        </>
      )}

      {showNoResults && (
        <EmptyState
          title={text.noResults.title}
          description={text.noResults.desc.replace('{query}', vm.query)}
        />
      )}

      {vm.toast && (
        <div className={classes.toast} role="status">
          <div className={classes.toastBody}>
            <span className={classes.toastTitle}>
              {text.listing.addedToCart.replace('{title}', vm.toast.title)}
            </span>
            {vm.toast.hint && <span className={classes.toastHint}>{vm.toast.hint}</span>}
          </div>
          <button type="button" className={classes.toastClose} onClick={vm.dismissToast} aria-label="Dismiss">
            ×
          </button>
        </div>
      )}
    </div>
  );
}
