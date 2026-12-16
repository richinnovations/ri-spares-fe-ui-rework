'use client';

import { DetailItem, Surface } from '@/components/ui';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import type { InterchangeEntry } from '../../../types/product.types';
import styles from './TechnicalSpecsPanel.module.scss';

export interface TechnicalSpecsPanelProps {
  partNo: string;
  brandName: string;
  specRows: { label: string; value: string }[];
  interchanges: InterchangeEntry[];
}

const text = UI_TEXT.productDetails;

export function TechnicalSpecsPanel({ partNo, brandName, specRows, interchanges }: TechnicalSpecsPanelProps) {
  const rows = [
    { label: text.labels.partNumber.replace(/:$/, ''), value: partNo },
    ...(brandName ? [{ label: text.labels.brand.replace(/:$/, ''), value: brandName }] : []),
    ...specRows,
  ];

  const oeRefs = interchanges
    .map((entry) => {
      const brand = entry.brandName ?? entry.brand;
      return entry.partNumber ? (brand ? `${entry.partNumber} (${brand})` : entry.partNumber) : null;
    })
    .filter(Boolean) as string[];

  return (
    <Surface radius="lg" withBorder padding="md" className={styles.panel}>
      <h2 className={styles.title}>{text.specsPanel.title}</h2>

      <div className={styles.grid}>
        {rows.map((row) => (
          <DetailItem
            key={row.label}
            label={row.label}
            value={row.value}
            direction="column"
            className={styles.item}
          />
        ))}
      </div>

      {oeRefs.length > 0 && (
        <div className={styles.oeRefs}>
          <DetailItem
            label={text.specsPanel.oeRefs}
            value={oeRefs.join(', ')}
            direction="column"
            className={styles.item}
          />
        </div>
      )}
    </Surface>
  );
}
