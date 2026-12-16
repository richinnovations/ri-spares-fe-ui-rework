'use client';

import { useState } from 'react';
import { Button, Surface } from '@/components/ui';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import type { CompatibilityEntry } from '../../../types/product.types';
import styles from './CompatibleVehiclesPanel.module.scss';

export interface CompatibleVehiclesPanelProps {
  compatByMake: Record<string, CompatibilityEntry[]>;
  onCheckCompatibility: () => void;
}

const VISIBLE_ROWS = 6;
const text = UI_TEXT.productDetails.compatiblePanel;

const summariseModels = (entries: CompatibilityEntry[]): string => {
  const models = [...new Set(entries.map((e) => e.modelName ?? e.model).filter(Boolean))];
  return models.slice(0, 3).join(', ');
};

export function CompatibleVehiclesPanel({ compatByMake, onCheckCompatibility }: CompatibleVehiclesPanelProps) {
  const [expanded, setExpanded] = useState(false);
  const makes = Object.keys(compatByMake);

  if (!makes.length) return null;

  const visible = expanded ? makes : makes.slice(0, VISIBLE_ROWS);
  const hidden = makes.length - visible.length;

  return (
    <Surface radius="lg" withBorder padding="md" className={styles.panel}>
      <div className={styles.header}>
        <h2 className={styles.title}>{text.title}</h2>
        <Button variant="secondary" className={styles.checkCta} onClick={onCheckCompatibility}>
          {text.checkCta}
        </Button>
      </div>

      <ul className={styles.list}>
        {visible.map((make) => (
          <li key={make} className={styles.row}>
            <span className={styles.make}>{make}</span>
            <span className={styles.models}>{summariseModels(compatByMake[make])}</span>
          </li>
        ))}
      </ul>

      {hidden > 0 && (
        <Button variant="ghost" onClick={() => setExpanded(true)}>
          +{hidden} {text.more}
        </Button>
      )}
    </Surface>
  );
}
