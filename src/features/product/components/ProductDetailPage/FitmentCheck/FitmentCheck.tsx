'use client';

import Link from 'next/link';
import type { Ref } from 'react';
import { Button, GearLoader, Icon, SearchBar, Tabs } from '@/components/ui';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import type { CompatibilityEntry, VehicleContext } from '../../../types/product.types';
import { useFitmentCheck } from './useFitmentCheck';
import styles from './FitmentCheck.module.scss';

export interface FitmentCheckProps {
  /** The product's part number — sent to the pipeline compatibility check. */
  partNumber: string;
  compatibility: CompatibilityEntry[];
  vehicleContext: VehicleContext | null;
  /** Lets the Compatible Vehicles panel scroll to and focus this input. */
  inputRef?: Ref<HTMLInputElement>;
}

const text = UI_TEXT.productDetails.fitment;

export function FitmentCheck({ partNumber, compatibility, vehicleContext, inputRef }: FitmentCheckProps) {
  const { tab, changeTab, input, setInput, submit, verdict, isChecking, searchHref } =
    useFitmentCheck({ partNumber, compatibility, vehicleContext });

  return (
    <section className={styles.root} aria-label={text.heading}>
      <div className={styles.header}>
        <h2 className={styles.heading}>{text.heading}</h2>
        <Tabs
          value={tab}
          onChange={changeTab}
          items={[
            { value: 'smart', label: text.tabs.smart },
            { value: 'vin', label: text.tabs.vin },
          ]}
        />
      </div>

      <SearchBar
        value={input}
        onValueChange={setInput}
        onSubmit={submit}
        placeholder={tab === 'vin' ? text.placeholders.vin : text.placeholders.smart}
        ariaLabel={text.heading}
        inputRef={inputRef}
        trailing={
          <Button
            variant="icon"
            className={styles.submitButton}
            aria-label={text.submit}
            onClick={() => submit(input)}
          >
            <Icon name="search" />
          </Button>
        }
      />

      {isChecking && (
        <div className={styles.checking}>
          <GearLoader size="sm" />
        </div>
      )}

      {!isChecking && verdict && (
        <div
          className={`${styles.verdict} ${
            verdict.status === 'fits'
              ? styles.verdictFits
              : verdict.status === 'noFit'
                ? styles.verdictNoFit
                : styles.verdictUnknown
          }`}
          role="status"
        >
          <Icon
            name={verdict.status === 'fits' ? 'checkCircle' : verdict.status === 'noFit' ? 'warning' : 'info'}
          />
          <span>
            {verdict.status === 'fits' && `${text.fits} ${verdict.vehicleLabel}`}
            {verdict.status === 'noFit' && `${text.noFit} ${verdict.vehicleLabel}`}
            {verdict.status === 'unknown' && (verdict.message || text.unknown)}
            {verdict.status !== 'unknown' && verdict.message && (
              <span className={styles.verdictNote}>{verdict.message}</span>
            )}
          </span>
          {searchHref && verdict.status !== 'unknown' && (
            <Link href={searchHref} className={styles.searchLink}>
              {text.searchLink}
            </Link>
          )}
        </div>
      )}
    </section>
  );
}
