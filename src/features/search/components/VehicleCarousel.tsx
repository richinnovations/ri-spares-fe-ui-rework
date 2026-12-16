'use client';

// Identified-vehicle strip above the listing sections. Rewritten to tokens +
// typed props; absent fields are skipped (no fabricated fallbacks).

import { useRef, useState } from 'react';
import { Icon } from '@/components/ui';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import type { TaggedVehicleResult } from '@/store/modules/search/slice';
import type { SearchUiStatus } from '../types/searchTypes';
import styles from './VehicleCarousel.module.scss';

const text = UI_TEXT.searchResults.vehicleCarousel;

interface VehicleCarouselProps {
  vehicleMatches: TaggedVehicleResult[];
  status: SearchUiStatus;
  onVehicleSelect?: (vehicle: TaggedVehicleResult) => void;
}

export const VehicleCarousel = ({ vehicleMatches, status, onVehicleSelect }: VehicleCarouselProps) => {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const sliderRef = useRef<HTMLDivElement>(null);

  if (vehicleMatches.length === 0 || status === 'NEED_MORE_INFO') return null;

  const scrollToCard = (idx: number) => {
    setSelectedIdx(idx);
    const card = sliderRef.current?.children[idx] as HTMLElement | undefined;
    card?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    onVehicleSelect?.(vehicleMatches[idx]);
  };

  return (
    <section className={styles.root} aria-label={text.title}>
      <header className={styles.header}>
        <div>
          <p className={styles.eyebrow}>
            {vehicleMatches.length > 1
              ? text.titleMultiple.replace('{count}', String(vehicleMatches.length))
              : text.title}
          </p>
          <p className={styles.hint}>
            {vehicleMatches.length > 1 ? text.hintMultiple : text.hintSingle}
          </p>
        </div>
        {vehicleMatches.length > 1 && (
          <div className={styles.nav}>
            <button
              type="button"
              className={styles.navBtn}
              onClick={() => scrollToCard(Math.max(0, selectedIdx - 1))}
              disabled={selectedIdx === 0}
              aria-label="Previous vehicle"
            >
              <Icon name="chevronLeft" size="sm" />
            </button>
            <button
              type="button"
              className={styles.navBtn}
              onClick={() => scrollToCard(Math.min(vehicleMatches.length - 1, selectedIdx + 1))}
              disabled={selectedIdx === vehicleMatches.length - 1}
              aria-label="Next vehicle"
            >
              <Icon name="chevronRight" size="sm" />
            </button>
          </div>
        )}
      </header>

      <div ref={sliderRef} className={styles.track}>
        {vehicleMatches.map((v, idx) => {
          const isActive = selectedIdx === idx;
          const years = [v.yearFrom, v.yearTo].filter(Boolean).join('–');
          return (
            <button
              type="button"
              key={v.vin || v.id || idx}
              onClick={() => scrollToCard(idx)}
              className={`${styles.card} ${isActive ? styles.active : ''}`.trim()}
            >
              <span className={styles.vehicleIcon}>
                <Icon name="carSide" size="lg" />
              </span>
              <span className={styles.details}>
                <span className={styles.matchTag}>{text.exactMatch}</span>
                <span className={styles.title}>
                  {[v.yearFrom, v.makeName, v.modelName].filter(Boolean).join(' ')}
                </span>
                <span className={styles.specs}>
                  {v.vin && (
                    <span>
                      <strong>{text.vin}</strong> {v.vin}
                    </span>
                  )}
                  {v.engineCode && (
                    <span>
                      <strong>{text.engine}</strong> {v.engineCode}
                    </span>
                  )}
                  {years && (
                    <span>
                      <strong>{text.years}</strong> {years}
                    </span>
                  )}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
};
