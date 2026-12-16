'use client';

// VIN path: type/paste a VIN → client syntax gate → live decode preview →
// pick the exact vehicle. Decode misses offer the resolve/manual fallbacks
// with the VIN carried along (it stays attached to whatever gets saved).

import { useMemo, useState } from 'react';
import { useDebouncedValue } from '@mantine/hooks';
import { Alert, Button, GearLoader, TextInput } from '@/components/ui';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import { isValidVIN } from '@/features/shared/utils/vin';
import { useResolveByVin } from '@/features/search/hooks/useResolver';
import type { UseAddVehicleFlow } from '../useAddVehicleFlow';
import { CandidateRows } from './CandidateRows';
import styles from '../AddVehicleModal.module.scss';

const text = UI_TEXT.account.garage.addFlow.vin;

export function VinStep({ flow }: { flow: UseAddVehicleFlow }) {
  const [value, setValue] = useState(flow.carriedVin);
  const [debounced] = useDebouncedValue(value, 350);

  const normalized = debounced.trim().toUpperCase();
  const syntaxValid = isValidVIN(normalized);
  const vinQuery = useResolveByVin(normalized, syntaxValid);

  const resolutionStatus = vinQuery.data?.result?.resolution?.status;
  const suggestions = useMemo(
    () => vinQuery.data?.result?.suggestions ?? [],
    [vinQuery.data],
  );
  const showInvalid = normalized.length >= 17 && !syntaxValid;
  const decodeMissed =
    syntaxValid && !vinQuery.isFetching && vinQuery.data != null &&
    (suggestions.length === 0 || resolutionStatus === 'no_match' || resolutionStatus === 'invalid_vin');

  const carryTo = (go: () => void) => {
    flow.setCarriedVin(syntaxValid ? normalized : '');
    go();
  };

  return (
    <div className={styles.stack}>
      <TextInput
        label={text.label}
        placeholder={text.placeholder}
        value={value}
        name="vin"
        autoFocus
        onChange={(e) => setValue(e.target.value)}
        error={showInvalid ? text.invalid : undefined}
      />

      {syntaxValid && vinQuery.isFetching && (
        <div className={styles.loadingRow}>
          <GearLoader label={text.searching} />
        </div>
      )}

      {suggestions.length > 0 && (
        <CandidateRows
          prompt={text.pickPrompt}
          rows={suggestions.map((s, i) => ({
            key: `${s.candidateId ?? s.kTypeId ?? i}`,
            image: s.imageThumbUrl ?? s.imageUrl,
            title: s.label,
            meta: [s.yearFrom, s.yearTo].filter(Boolean).join(' – ') || undefined,
          }))}
          onPick={(index) => flow.pickVinSuggestion(suggestions[index], normalized)}
        />
      )}

      {decodeMissed && (
        <div className={styles.stack}>
          <Alert tone="info">
            {text.noMatch} {text.noMatchHint}
          </Alert>
          <div className={styles.actionRow}>
            <Button variant="primary" onClick={() => carryTo(flow.chooseResolve)}>
              {text.tryResolveCta}
            </Button>
            <Button variant="secondary" onClick={() => carryTo(flow.chooseManual)}>
              {text.tryManualCta}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
