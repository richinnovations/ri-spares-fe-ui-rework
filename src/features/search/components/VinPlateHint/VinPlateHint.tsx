'use client';
// Number-plate-styled VIN format hint rendered inside the hero search bar
// when VIN mode is explicitly pinned. Purely presentational: a primary side
// band, the 17-char mask grouped WMI·VDS·VIS with ghost placeholders filling
// in as the user types, and a live n/17 counter. On phones only the band +
// counter render (the full mask needs ~sm width).

import {
  vinPlateGroups,
  VIN_LENGTH,
  VIN_PLATE_MASK_CHAR,
} from '../../utils/modeValidation';
import styles from './VinPlateHint.module.scss';

export interface VinPlateHintProps {
  /** Current search input value. */
  value: string;
}

export function VinPlateHint({ value }: VinPlateHintProps) {
  const plate = vinPlateGroups(value);
  const label = `VIN format: ${plate.typedCount} of ${VIN_LENGTH} characters entered`;

  return (
    <span className={styles.plate} role="status" aria-label={label}>
      <span className={styles.band} aria-hidden="true">
        VIN
      </span>
      <span className={styles.mask} aria-hidden="true">
        {plate.groups.map((group, groupIndex) => (
          // Positional keys are correct here: groups/cells ARE their position.
          <span key={groupIndex} className={styles.group}>
            {group.split('').map((char, charIndex) => {
              const ghost = char === VIN_PLATE_MASK_CHAR;
              return (
                <span
                  key={charIndex}
                  className={ghost ? styles.ghost : styles.char}
                  data-ghost={ghost || undefined}
                >
                  {char}
                </span>
              );
            })}
          </span>
        ))}
      </span>
      <span
        className={plate.overflow ? `${styles.counter} ${styles.over}` : styles.counter}
        aria-hidden="true"
      >
        {plate.typedCount}/{VIN_LENGTH}
      </span>
    </span>
  );
}
