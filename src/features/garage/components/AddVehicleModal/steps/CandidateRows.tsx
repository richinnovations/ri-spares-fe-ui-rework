'use client';

// Shared candidate picker rows (VIN decode results + resolver variants):
// image thumb, title, optional subtitle/meta line. Purely presentational.

import { Thumb } from '@/components/ui';
import styles from '../AddVehicleModal.module.scss';

export interface CandidateRow {
  key: string;
  image?: string | null;
  title: string;
  subtitle?: string;
  meta?: string;
}

export interface CandidateRowsProps {
  prompt: string;
  rows: CandidateRow[];
  onPick: (index: number) => void;
}

export function CandidateRows({ prompt, rows, onPick }: CandidateRowsProps) {
  return (
    <div className={styles.candidates}>
      <p className={styles.prompt}>{prompt}</p>
      <ul className={styles.candidateList}>
        {rows.map((row, index) => (
          <li key={row.key}>
            <button type="button" className={styles.candidateRow} onClick={() => onPick(index)}>
              <Thumb src={row.image} fallbackIcon="car" className={styles.candidateThumb} />
              <span className={styles.candidateText}>
                <span className={styles.candidateTitle}>{row.title}</span>
                {row.subtitle && <span className={styles.candidateSubtitle}>{row.subtitle}</span>}
                {row.meta && <span className={styles.candidateMeta}>{row.meta}</span>}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
