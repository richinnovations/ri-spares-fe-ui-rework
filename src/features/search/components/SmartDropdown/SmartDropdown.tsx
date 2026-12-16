'use client';

import { Surface, Icon, Thumb } from '@/components/ui';
import { SuggestionsPanel } from '../SuggestionsPanel';
import type { DropdownState, VehicleContext } from '@/features/search/types/dropdown.types';
import {
  candidateContext,
  candidateLabel,
  vinContext,
} from '@/features/shared/utils/vehicleCandidates';
import classes from './SmartDropdown.module.scss';

export interface SmartDropdownProps {
  state: DropdownState;
  onPickSuggestion: (text: string) => void;
  onPickVehicle: (ctx: VehicleContext, label: string) => void;
}

/** Presentational: renders whichever dropdown state useHeroSearch computed. */
export function SmartDropdown({ state, onPickSuggestion, onPickVehicle }: SmartDropdownProps) {
  switch (state.kind) {
    case 'empty':
      return null;

    case 'loading':
      return (
        <Surface withBorder shadow padding="sm" radius="lg" className={classes.root}>
          <p className={classes.empty}>Searching…</p>
        </Surface>
      );

    case 'blocked':
      return (
        <Surface withBorder shadow padding="sm" radius="lg" className={classes.root}>
          <p className={classes.empty}>
            We couldn&apos;t recognize a vehicle or part in that. Try a make, model or part name —
            or press Enter to search anyway.
          </p>
        </Surface>
      );

    case 'suggestions':
      return (
        <SuggestionsPanel
          suggestions={state.suggestions}
          loading={state.loading}
          onPick={onPickSuggestion}
        />
      );

    case 'vinVariants':
      return (
        <Surface withBorder shadow padding="sm" radius="lg" className={classes.root}>
          <p className={classes.label}>{state.message ?? 'Vehicles matching this VIN'}</p>
          <ul className={classes.list}>
            {state.suggestions.map((s, i) => (
              <li key={s.candidateId ?? `${s.label}-${i}`}>
                <button type="button" className={classes.row} onClick={() => onPickVehicle(vinContext(s), s.label)}>
                  <Thumb src={s.imageThumbUrl ?? s.imageUrl} fallbackIcon="car" className={classes.rowThumb} />
                  <span className={classes.rowText}>{s.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </Surface>
      );

    case 'vehicleCandidates':
      return (
        <Surface withBorder shadow padding="sm" radius="lg" className={classes.root}>
          <p className={classes.label}>{state.message ?? 'Select your vehicle'}</p>
          <ul className={classes.list}>
            {state.candidates.map((c, i) => (
              <li key={`${c.ktype_id ?? c.linkage_target_id ?? i}`}>
                <button
                  type="button"
                  className={classes.row}
                  onClick={() => onPickVehicle(candidateContext(c), candidateLabel(c))}
                >
                  <Thumb src={c.image_url} fallbackIcon="car" className={classes.rowThumb} />
                  <span className={classes.rowText}>{c.variant_display ?? candidateLabel(c)}</span>
                </button>
              </li>
            ))}
          </ul>
        </Surface>
      );

    case 'vehicleSuccess':
      return (
        <Surface withBorder shadow padding="sm" radius="lg" className={classes.root}>
          <p className={classes.label}>{state.message ?? 'Vehicle found'}</p>
          <button
            type="button"
            className={classes.row}
            onClick={() => onPickVehicle(state.vehicle, candidateLabel(state.vehicle))}
          >
            <Thumb
              src={state.vehicle.image_thumb_url ?? state.vehicle.image_url}
              fallbackIcon="car"
              className={classes.rowThumb}
            />
            <span className={classes.rowText}>{state.vehicle.variant_display ?? candidateLabel(state.vehicle)}</span>
          </button>
        </Surface>
      );

    case 'incomplete':
      return (
        <Surface withBorder shadow padding="sm" radius="lg" className={classes.root}>
          <p className={classes.label}>{state.message ?? 'Add a bit more to narrow it down'}</p>
          {state.candidates && state.candidates.length > 0 && (
            <ul className={classes.list}>
              {state.candidates.map((c, i) => (
                <li key={`${c.ktype_id ?? c.linkage_target_id ?? i}`}>
                  <button
                    type="button"
                    className={classes.row}
                    onClick={() => onPickVehicle(candidateContext(c), candidateLabel(c))}
                  >
                    <Thumb src={c.image_url} fallbackIcon="car" className={classes.rowThumb} />
                    <span className={classes.rowText}>{c.variant_display ?? candidateLabel(c)}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Surface>
      );

    case 'part':
      return (
        <Surface withBorder shadow padding="sm" radius="lg" className={classes.root}>
          <p className={classes.label}>{state.displayText ?? 'Matching parts'}</p>
          <ul className={classes.list}>
            {state.parts.map((p, i) => (
              <li key={`${p.legacyArticleId ?? p.partNumber ?? i}`}>
                <button
                  type="button"
                  className={classes.row}
                  onClick={() => onPickSuggestion(p.partNumber ?? '')}
                >
                  <Icon name="barcode" size="sm" className={classes.rowIcon} />
                  <span className={classes.rowText}>
                    {[p.partNumber, p.brandName, p.partName].filter(Boolean).join(' · ')}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <p className={classes.hint}>Add your vehicle for exact fitment.</p>
        </Surface>
      );

    default:
      return null;
  }
}
