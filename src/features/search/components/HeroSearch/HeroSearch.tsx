'use client';

import { useRef } from 'react';
import { useMediaQuery } from '@mantine/hooks';
import { SearchBar, Chip, Icon, Alert } from '@/components/ui';
import { useHeroSearch } from '@/features/search/hooks/useHeroSearch';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import type { SearchModeId } from '@/features/shared/config/searchModes';
import { SmartDropdown } from '../SmartDropdown';
import { SearchDropdown } from '../SearchDropdown';
import { GateFeedbackBar } from '../GateFeedbackBar';
import { PopularSearchTicker } from '../PopularSearchTicker';
import { VinPlateHint } from '../VinPlateHint';
import classes from './HeroSearch.module.scss';
import { useStoreLocale } from '@/providers/theme/ModuleThemeProvider';

export interface HeroSearchProps {
  placeholder?: string;
  className?: string;
}

/** Condensed labels for the phones-only mode tabs (full labels stay in the desktop selector). */
const MODE_TAB_LABELS: Record<string, string> = {
  SEMANTIC: 'Smart',
  PART: 'Part #',
  VIN: 'VIN #',
  BULK: 'Bulk',
};

/** Placeholder follows the selected mode so a pinned VIN/PART bar states its format. */
const MODE_PLACEHOLDERS: Record<SearchModeId, string> = {
  SEMANTIC: 'Search by Part #, VIN, Vehicle, or describe what you need…',
  PART: UI_TEXT.search.placeholders.PART,
  VIN: UI_TEXT.search.placeholders.VIN,
  BULK: UI_TEXT.search.placeholders.BULK,
};

/** Format example appended to a blocked-submit message, keyed by mode. */
const MODE_EXAMPLES: Partial<Record<SearchModeId, string>> = {
  VIN: UI_TEXT.search.suggestions.VIN,
  PART: UI_TEXT.search.suggestions.PART,
};

/**
 * Landing-page search composition. Injects mic (voice), [VIN]/[PART #] quick tags, the camera
 * (image search) action and the suggestions/fitment dropdown into the reusable SearchBar shell.
 */
export function HeroSearch({ placeholder, className }: HeroSearchProps) {
  const search = useHeroSearch();
  const { locale } = useStoreLocale();
  const ar = locale === 'ar';
  const inputRef = useRef<HTMLInputElement>(null);
  // Phones reserve a whitespace band below the bar (see Hero.module.scss), so keep the panel
  // permanently open there — nothing sits under it and the tabs make it the mobile centrepiece.
  const isMobile = useMediaQuery('(max-width: 639px)');

  // A picked ticker query behaves like the user typed it: value set, input focused, panel open
  // (open = focused + non-empty value), which in turn fades the ticker out via `hidden`.
  const handleTickerPick = (text: string) => {
    search.onValueChange(text);
    search.onFocus();
    inputRef.current?.focus();
  };

  const leading = (
    <button
      type="button"
      className={`${classes.micBtn} ${search.voice.recording ? classes.recording : ''}`.trim()}
      onClick={search.voice.toggle}
      aria-label={search.voice.recording ? 'Stop voice input' : 'Search by voice'}
    >
      <Icon name="mic" />
    </button>
  );

  // The plate sits OUTSIDE .quickTags: the tags are hidden on phones, but the
  // plate's compact form (band + n/17 counter) is exactly the mobile feedback.
  const inlineEnd = (
    <>
      {search.plate && <VinPlateHint value={search.value} />}
      <span className={classes.quickTags}>
        <Chip label="VIN" variant="regular" active={search.mode === 'VIN'} onClick={() => search.toggleQuickMode('VIN')} />
        <Chip label="PART #" variant="regular" active={search.mode === 'PART'} onClick={() => search.toggleQuickMode('PART')} />
      </span>
    </>
  );

  const trailing = (
    <>
      <input
        ref={search.fileInputRef}
        type="file"
        accept="image/*,.pdf,.doc,.docx,.xls,.xlsx"
        hidden
        onChange={search.handleFile}
      />
      <input
        ref={search.bulkInputRef}
        type="file"
        accept=".csv,.xls,.xlsx"
        hidden
        onChange={search.handleBulkFile}
      />
      <button type="button" className={classes.cameraBtn} onClick={search.openFilePicker} aria-label="Search by image">
        <Icon name="camera" />
      </button>
    </>
  );

  // Phones-only: the search-type selector rides above the bar as a compact tab strip
  // (the in-panel selector is hidden on this breakpoint). See HeroSearch.module.scss.
  // Labels are shortened here so all four tabs stay neat on a narrow screen.
  const modeTabs = (
    <div className={classes.modeTabs} role="tablist" aria-label="Search type">
      {search.modeOptions.map((option) => {
        const active = search.mode === option.value;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={active}
            className={`${classes.modeTab} ${active ? classes.modeTabActive : ''}`.trim()}
            onClick={() => search.selectMode(option.value)}
          >
            {option.leftIcon && <Icon name={option.leftIcon} size="sm" />}
            <span>{ar ? ({ SEMANTIC: 'ذكي', PART: 'رقم القطعة', VIN: 'رقم الهيكل', BULK: 'بحث جماعي' } as Record<string, string>)[option.value] ?? option.label : MODE_TAB_LABELS[option.value] ?? option.label}</span>
          </button>
        );
      })}
    </div>
  );

  const dropdown = (
    <SearchDropdown
      mode={search.mode}
      modeOptions={search.modeOptions}
      onModeChange={search.selectMode}
      onAction={() => search.submit()}
      actionLabel={ar ? 'بحث' : 'Search'}
    >
      {/* Phones only: the panel's pane is empty until the user types, so the compact
          ticker fills it with rotating popular queries. Desktop keeps the feed variant
          docked in the hero band below. */}
      {isMobile && search.dropdownState.kind === 'empty' && (
        <PopularSearchTicker variant="compact" onPick={handleTickerPick} />
      )}
      {search.submitBlocked && (
        <Alert tone="error" className={classes.validationAlert}>
          {search.submitBlocked.message}
          {MODE_EXAMPLES[search.mode] && (
            <span className={classes.validationExample}>
              Example: {MODE_EXAMPLES[search.mode]}
            </span>
          )}
        </Alert>
      )}
      {search.gateFeedback && <GateFeedbackBar feedback={search.gateFeedback} />}
      <SmartDropdown
        state={search.dropdownState}
        onPickSuggestion={search.pickSuggestion}
        onPickVehicle={search.pickVehicle}
      />
    </SearchDropdown>
  );

  return (
    <>
      <div className={classes.root} ref={search.containerRef}>
        {modeTabs}
        <SearchBar
          size="lg"
          elevated
          placeholder={ar ? 'ابحث برقم القطعة أو رقم الهيكل أو اسم المركبة...' : placeholder ?? MODE_PLACEHOLDERS[search.mode]}
          value={search.value}
          onValueChange={search.onValueChange}
          onSubmit={search.submit}
          onFocus={search.onFocus}
          invalid={!!search.submitBlocked}
          open={search.open || Boolean(isMobile)}
          leading={leading}
          inlineEnd={inlineEnd}
          trailing={trailing}
          dropdown={dropdown}
          inputRef={inputRef}
          className={className}
        />
      </div>
      {/* Sibling of .root on purpose: it anchors to Hero's .searchDock (the band's bottom-left
          corner), not the centred search column. Delete this line to remove the feature. */}
      <PopularSearchTicker hidden={search.open} onPick={handleTickerPick} />
    </>
  );
}
