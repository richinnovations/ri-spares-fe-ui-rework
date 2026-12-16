'use client';

// Final step: identity summary + the last editable details (year when the
// pick didn't carry one, optional VIN attach, fuel type), then save. The
// server stamps the verification status; nothing here can force it.

import { Alert, Button, Select, TextInput, Thumb } from '@/components/ui';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import { isValidVIN } from '@/features/shared/utils/vin';
import { useVehicleImage } from '@/features/shared/hooks/useVehicleImage';
import type { GarageFuelType } from '../../../types/garage.types';
import type { UseAddVehicleFlow } from '../useAddVehicleFlow';
import styles from '../AddVehicleModal.module.scss';

const text = UI_TEXT.account.garage.addFlow.confirm;
const manualText = UI_TEXT.account.garage.addFlow.manual;

const FUEL_OPTIONS = [
  { value: '', label: manualText.fuelUnknown },
  ...(['PETROL', 'DIESEL', 'ELECTRIC', 'HYBRID', 'CNG'] as const).map((value) => ({
    value,
    label: value,
  })),
];

export function ConfirmStep({ flow }: { flow: UseAddVehicleFlow }) {
  const pending = flow.pending;
  const { data: imageLookup } = useVehicleImage(
    pending?.makerName ?? '',
    pending?.modelSeriesName,
  );

  if (!pending) return null;

  const vinValue = pending.vinNumber ?? '';
  const vinInvalid = vinValue !== '' && !isValidVIN(vinValue);
  const maxYear = new Date().getFullYear() + 1;
  const yearMissing = pending.year == null;
  const yearInvalid =
    pending.year != null && (pending.year < 1990 || pending.year > maxYear);
  const isResolved = pending.ktypeId != null || pending.linkageTargetId != null;
  const fromVinPick = pending.entryMethod === 'VIN';

  const name = [pending.makerName, pending.modelSeriesName, pending.variantDisplay]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={styles.stack}>
      <div className={styles.summary}>
        <Thumb
          src={pending.imageUrl ?? imageLookup?.thumb_url ?? imageLookup?.image_url}
          alt={name}
          fallbackIcon="car"
          className={styles.summaryThumb}
        />
        <div className={styles.summaryText}>
          <p className={styles.summaryName}>{name}</p>
          {vinValue && !vinInvalid && <p className={styles.summaryVin}>{vinValue}</p>}
        </div>
      </div>

      {!isResolved && <Alert tone="info">{text.unverifiedNote}</Alert>}
      {flow.saveError && <Alert tone="error">{flow.saveError}</Alert>}

      <TextInput
        label={manualText.yearLabel}
        placeholder={manualText.yearPlaceholder}
        name="confirmYear"
        type="number"
        inputMode="numeric"
        required
        value={pending.year != null ? String(pending.year) : ''}
        onChange={(e) => {
          const year = Number(e.target.value);
          flow.setYear(Number.isInteger(year) && e.target.value !== '' ? year : undefined);
        }}
        error={yearInvalid ? manualText.yearInvalid : undefined}
      />

      {!fromVinPick && (
        <TextInput
          label={text.vinAttachLabel}
          placeholder={manualText.vinPlaceholder}
          hint={text.vinAttachHint}
          name="confirmVin"
          value={vinValue}
          onChange={(e) => flow.attachVin(e.target.value)}
          error={vinInvalid ? manualText.vinInvalid : undefined}
        />
      )}

      <div className={styles.field}>
        <span className={styles.fieldLabel} id="garage-fuel-type-label">
          {manualText.fuelLabel}
        </span>
        <Select
          options={FUEL_OPTIONS}
          value={pending.fuelType ?? ''}
          onChange={(value) => flow.setFuelType((value || undefined) as GarageFuelType | undefined)}
          ariaLabel={manualText.fuelLabel}
          block
        />
      </div>

      <div className={styles.actionRow}>
        <Button variant="ghost" onClick={flow.back} disabled={flow.saving}>
          {text.backCta}
        </Button>
        <Button
          variant="primary"
          onClick={flow.save}
          loading={flow.saving}
          disabled={yearMissing || yearInvalid || vinInvalid}
        >
          {text.saveCta}
        </Button>
      </div>
    </div>
  );
}
