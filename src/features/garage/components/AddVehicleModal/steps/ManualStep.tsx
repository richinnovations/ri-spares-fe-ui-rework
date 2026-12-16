'use client';

// Manual fallback — the ONLY free-text entry path, rule-validated with the
// house useValidatedForm pattern. Labels use the CORRECT semantics (Make =
// Toyota, Model = Camry, Variant = trim), unlike the legacy modal.

import { Button, TextInput } from '@/components/ui';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import { useValidatedForm } from '@/features/shared/hooks/useValidatedForm';
import { required, vin, type Rule } from '@/features/shared/validation/rules';
import type { ManualValues, UseAddVehicleFlow } from '../useAddVehicleFlow';
import styles from '../AddVehicleModal.module.scss';

const text = UI_TEXT.account.garage.addFlow.manual;

const MIN_YEAR = 1990;

const yearRule: Rule = (value) => {
  if (value.trim() === '') return null; // `required` reports the empty case
  const year = Number(value);
  const max = new Date().getFullYear() + 1;
  return Number.isInteger(year) && year >= MIN_YEAR && year <= max ? null : text.yearInvalid;
};

type Field = keyof ManualValues;

const rules: Record<Field, Rule[]> = {
  makerName: [required(text.makeRequired)],
  modelSeriesName: [required(text.modelRequired)],
  variantDisplay: [],
  year: [required(text.yearRequired), yearRule],
  vinNumber: [vin(text.vinInvalid)],
};

export function ManualStep({ flow }: { flow: UseAddVehicleFlow }) {
  const form = useValidatedForm<Field>(rules, async (values) => {
    flow.submitManual(values as ManualValues);
  });

  return (
    <form
      ref={form.formRef}
      onSubmit={form.handleSubmit}
      onChange={form.handleChange}
      className={styles.stack}
    >
      <TextInput
        label={text.makeLabel}
        placeholder={text.makePlaceholder}
        name="makerName"
        required
        error={form.errors.makerName}
      />
      <TextInput
        label={text.modelLabel}
        placeholder={text.modelPlaceholder}
        name="modelSeriesName"
        required
        error={form.errors.modelSeriesName}
      />
      <TextInput
        label={text.variantLabel}
        placeholder={text.variantPlaceholder}
        name="variantDisplay"
        error={form.errors.variantDisplay}
      />
      <TextInput
        label={text.yearLabel}
        placeholder={text.yearPlaceholder}
        name="year"
        type="number"
        inputMode="numeric"
        required
        error={form.errors.year}
      />
      <TextInput
        label={text.vinLabel}
        placeholder={text.vinPlaceholder}
        name="vinNumber"
        defaultValue={flow.carriedVin}
        error={form.errors.vinNumber}
      />
      <Button variant="primary" type="submit" fullWidth loading={form.loading}>
        {UI_TEXT.account.garage.addFlow.confirm.title}
      </Button>
    </form>
  );
}
