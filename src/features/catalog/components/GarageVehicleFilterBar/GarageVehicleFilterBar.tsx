'use client';

import { Chip } from '@/components/ui';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import type { CategoryVehicleOption, VehicleFilterValue } from '../CategoryPartsPage/useCategoryPartsPage';
import classes from './GarageVehicleFilterBar.module.scss';

const text = UI_TEXT.categoryParts.filterBar;

export interface GarageVehicleFilterBarProps {
  value: VehicleFilterValue;
  onChange: (value: VehicleFilterValue) => void;
  vehicles: CategoryVehicleOption[];
  /** Only shown once there's more than one garage vehicle to distinguish it from. */
  showFittingChip: boolean;
}

/** Per-garage-vehicle fitment chips — "All parts" / "Fits my vehicles" / one per vehicle. */
export function GarageVehicleFilterBar({
  value,
  onChange,
  vehicles,
  showFittingChip,
}: GarageVehicleFilterBarProps) {
  return (
    <div className={classes.root} role="group" aria-label={text.all}>
      <Chip label={text.all} active={value === 'all'} onClick={() => onChange('all')} />
      {showFittingChip && (
        <Chip
          label={text.fitting}
          leftIcon="carSide"
          active={value === 'fitting'}
          onClick={() => onChange('fitting')}
        />
      )}
      {vehicles.map((vehicle) => (
        <Chip
          key={vehicle.id}
          label={vehicle.label}
          active={value === vehicle.id}
          onClick={() => onChange(vehicle.id)}
        />
      ))}
    </div>
  );
}
