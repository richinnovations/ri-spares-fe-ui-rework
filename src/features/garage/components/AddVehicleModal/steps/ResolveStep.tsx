'use client';

// Make/model path: free-text typeahead against the deterministic resolver
// (same /parse-query the hero search uses — no ONNX gate here, intent is
// explicit). SUCCESS confirms one vehicle; SELECT_VARIANT lists candidates;
// YEAR_OUT_OF_RANGE shows the real production window but never blocks the
// manual fallback.

import { useState } from 'react';
import { useDebouncedValue } from '@mantine/hooks';
import { Alert, Button, GearLoader, TextInput } from '@/components/ui';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import { useResolveVehicle } from '@/features/search/hooks/useResolver';
import { candidateLabel } from '@/features/shared/utils/vehicleCandidates';
import type { UseAddVehicleFlow } from '../useAddVehicleFlow';
import { CandidateRows } from './CandidateRows';
import styles from '../AddVehicleModal.module.scss';

const text = UI_TEXT.account.garage.addFlow.resolve;

const MIN_QUERY_LENGTH = 3;

/** Pull the year the user typed out of the query for the confirm step. */
function typedYear(query: string): number | undefined {
  const match = query.match(/\b(19[5-9]\d|20[0-4]\d)\b/);
  return match ? Number(match[0]) : undefined;
}

export function ResolveStep({ flow }: { flow: UseAddVehicleFlow }) {
  const [value, setValue] = useState('');
  const [debounced] = useDebouncedValue(value, 350);

  const query = debounced.trim();
  const enabled = query.length >= MIN_QUERY_LENGTH;
  const parseQuery = useResolveVehicle(query, enabled);
  const result = enabled ? parseQuery.data : undefined;
  const year = typedYear(query);

  return (
    <div className={styles.stack}>
      <TextInput
        label={text.label}
        placeholder={text.placeholder}
        value={value}
        name="vehicleQuery"
        autoFocus
        onChange={(e) => setValue(e.target.value)}
      />

      {enabled && parseQuery.isFetching && (
        <div className={styles.loadingRow}>
          <GearLoader label={text.searching} />
        </div>
      )}

      {result?.status === 'SUCCESS' && (
        <CandidateRows
          prompt={text.confirmPrompt}
          rows={[{
            key: `${result.vehicle.ktype_id ?? 'success'}`,
            image: result.vehicle.image_thumb_url ?? result.vehicle.image_url,
            title: [result.vehicle.maker_name, result.vehicle.model_series_name, result.vehicle.variant_display]
              .filter(Boolean)
              .join(' '),
            meta: [result.vehicle.year_from, result.vehicle.year_to].filter(Boolean).join(' – ') || undefined,
          }]}
          onPick={() => flow.pickResolvedVehicle(result.vehicle)}
        />
      )}

      {result?.status === 'SELECT_VARIANT' && (
        <CandidateRows
          prompt={result.message ?? text.pickPrompt}
          rows={result.candidates.map((c, i) => ({
            key: `${c.ktype_id ?? c.linkage_target_id ?? i}`,
            image: c.image_url,
            title: candidateLabel(c),
          }))}
          onPick={(index) => flow.pickVariantCandidate(result.candidates[index], year)}
        />
      )}

      {result?.status === 'INCOMPLETE' && result.message && (
        <Alert tone="info">{result.message}</Alert>
      )}

      {result?.status === 'ERROR' && (
        <Alert tone="warning">
          {result.reason === 'YEAR_OUT_OF_RANGE' && result.suggestions
            ? `${result.message ?? text.yearOutOfRange} ${text.yearRangeHint
                .replace('{from}', String(result.suggestions.year_from ?? '?'))
                .replace('{to}', String(result.suggestions.year_to ?? 'present'))}`
            : result.message ?? text.noMatch}
        </Alert>
      )}

      <Button variant="ghost" onClick={flow.chooseManual}>
        {text.manualCta}
      </Button>
    </div>
  );
}
