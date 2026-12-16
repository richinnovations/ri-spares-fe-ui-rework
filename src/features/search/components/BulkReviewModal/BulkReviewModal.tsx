'use client';
// Bulk-search review modal — parses the uploaded CSV/TXT/Excel file into
// items, runs them through the REAL bulk search endpoint, and shows per-item
// outcomes (no mock data). Each row links to the full results page.

import { FaFileExcel, FaFileAlt, FaTimes, FaSearch } from 'react-icons/fa';
import type { BulkSearchItemResult } from '../../types/searchTypes';
import { useBulkReview } from './useBulkReview';
import styles from './BulkReviewModal.module.scss';

export interface BulkReviewModalProps {
  isOpen: boolean;
  file: File | null;
  onClose: () => void;
}

const STATUS_LABEL: Record<BulkSearchItemResult['status'], string> = {
  CREATED: 'Identified',
  NEED_MORE_INFO: 'Needs info',
  NO_MATCH: 'No match',
  SESSION_ENDED: 'Search ended',
  ERROR: 'Error',
};

function ResultRow({
  item,
  onView,
}: {
  item: BulkSearchItemResult;
  onView: (item: BulkSearchItemResult) => void;
}) {
  const detail =
    item.status === 'ERROR'
      ? item.error ?? 'Search failed'
      : item.status === 'CREATED'
        ? `${item.productCount} part(s)${item.topMatch ? ` — ${item.topMatch}` : ''}`
        : item.status === 'NEED_MORE_INFO'
          ? 'Needs a vehicle/variant pick'
          : item.status === 'SESSION_ENDED'
            ? 'Session limit reached — start a new search'
            : 'Nothing matched';

  return (
    <li className={styles.resultRow}>
      <span className={styles.resultInput}>{item.input}</span>
      <span className={styles.statusBadge} data-status={item.status}>
        {STATUS_LABEL[item.status]}
      </span>
      <span className={styles.resultDetail}>{detail}</span>
      {item.status !== 'ERROR' && (
        <button type="button" className={styles.viewButton} onClick={() => onView(item)}>
          View results
        </button>
      )}
    </li>
  );
}

export default function BulkReviewModal({ isOpen, file, onClose }: BulkReviewModalProps) {
  const { phase, items, results, summary, error, runSearch, viewItem } = useBulkReview(
    file,
    isOpen,
  );

  if (!isOpen) return null;

  const isSpreadsheet = /\.(xlsx?|xlsm)$/i.test(file?.name ?? '');

  return (
    <div className={styles.overlay} role="dialog" aria-modal="true" aria-label="Bulk search review">
      <div className={styles.modal}>
        <div className={styles.header}>
          <div>
            <h2 className={styles.heading}>Bulk search</h2>
            <span className={styles.fileTag}>
              {isSpreadsheet ? <FaFileExcel size={14} /> : <FaFileAlt size={14} />}
              {file?.name ?? 'upload'}
            </span>
          </div>
          <button
            type="button"
            className={styles.closeButton}
            onClick={onClose}
            aria-label="Close bulk search"
          >
            <FaTimes size={18} />
          </button>
        </div>

        <div className={styles.body}>
          {phase === 'parsing' && <p className={styles.stateNote}>Reading {file?.name}…</p>}

          {phase === 'error' && <p className={styles.errorNote}>{error}</p>}

          {phase === 'ready' && (
            <>
              <p className={styles.footerNote}>
                Found {items.length} item(s) to search — VINs, part numbers and descriptions are
                detected automatically.
              </p>
              <ul className={styles.itemChips}>
                {items.map((item) => (
                  <li key={item} className={styles.itemChip}>
                    {item}
                  </li>
                ))}
              </ul>
            </>
          )}

          {phase === 'searching' && (
            <p className={styles.stateNote}>Searching {items.length} item(s)…</p>
          )}

          {phase === 'done' && summary && (
            <>
              <div className={styles.summaryRow}>
                <span className={styles.summaryChip} data-kind="identified">
                  {summary.identified} identified
                </span>
                <span className={styles.summaryChip}>{summary.needMoreInfo} need info</span>
                <span className={styles.summaryChip}>{summary.noMatch} no match</span>
                {summary.errors > 0 && (
                  <span className={styles.summaryChip}>{summary.errors} errors</span>
                )}
              </div>
              <ul className={styles.resultList}>
                {results.map((item) => (
                  <ResultRow key={item.input} item={item} onView={viewItem} />
                ))}
              </ul>
            </>
          )}
        </div>

        <div className={styles.footer}>
          <span className={styles.footerNote}>
            {phase === 'done' && summary
              ? `${summary.total} item(s) searched`
              : `Up to 50 items per upload`}
          </span>
          {phase === 'ready' && (
            <button type="button" className={styles.primaryButton} onClick={runSearch}>
              <FaSearch size={14} /> Search {items.length} item(s)
            </button>
          )}
          {(phase === 'done' || phase === 'error') && (
            <button type="button" className={styles.primaryButton} onClick={onClose}>
              Done
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
