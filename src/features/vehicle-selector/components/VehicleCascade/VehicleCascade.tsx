'use client';

// Make → Model → Year → Variant cascade. Pure presentation — all state and data
// logic lives in useVehicleSelector.

import { Alert, Button, Combobox } from '@/components/ui';
import { useVehicleSelector } from '../../hooks/useVehicleSelector';
import type { SelectedVehicle } from '../../types/vehicleSelector.types';
import styles from './VehicleCascade.module.scss';
import { useStoreLocale } from '@/providers/theme/ModuleThemeProvider';

export interface VehicleCascadeProps {
  onResolved: (vehicle: SelectedVehicle) => void;
  initialMakeId?: number | null;
}

const STEPS = ['Make', 'Model', 'Year', 'Variant'] as const;

export function VehicleCascade({ onResolved, initialMakeId = null }: VehicleCascadeProps) {
  const { locale } = useStoreLocale();
  const ar = locale === 'ar';
  const selector = useVehicleSelector({ onResolved, initialMakeId });

  if (selector.makesError) {
    return (
      <div className={styles.errorBox}>
        <Alert tone="warning">{ar ? 'البحث عن المركبات غير متاح مؤقتاً.' : 'Vehicle lookup is temporarily unavailable.'}</Alert>
        <Button variant="secondary" leftIcon="sync" onClick={() => selector.retryMakes()}>
          {ar ? 'حاول مجدداً' : 'Try again'}
        </Button>
      </div>
    );
  }

  return (
    <div className={styles.cascade}>
      <div className={styles.step}>
        <span className={styles.stepLabel}>
          <span className={styles.stepNumber}>01</span> {ar ? 'الماركة' : STEPS[0]}
        </span>
        <Combobox
          options={selector.makeOptions}
          value={selector.makeId === null ? null : String(selector.makeId)}
          onChange={selector.pickMake}
          placeholder={ar ? 'اختر الماركة' : 'Select make'}
          loading={selector.makesLoading}
          leftIcon="car"
          ariaLabel={ar ? 'ماركة المركبة' : 'Vehicle make'}
        />
      </div>

      <div className={styles.step}>
        <span className={styles.stepLabel}>
          <span className={styles.stepNumber}>02</span> {ar ? 'الطراز' : STEPS[1]}
        </span>
        <Combobox
          options={selector.modelOptions}
          value={selector.bucketKey}
          onChange={selector.pickModel}
          placeholder={selector.makeId === null ? (ar ? 'اختر الماركة أولاً' : 'Choose a make first') : (ar ? 'اختر الطراز' : 'Select model')}
          disabled={selector.makeId === null}
          loading={selector.modelsLoading}
          leftIcon="carSide"
          ariaLabel={ar ? 'طراز المركبة' : 'Vehicle model'}
        />
      </div>

      <div className={styles.step}>
        <span className={styles.stepLabel}>
          <span className={styles.stepNumber}>03</span> {ar ? 'السنة' : STEPS[2]}
          <span className={styles.stepOptional}>{ar ? 'اختياري' : 'optional'}</span>
        </span>
        <Combobox
          options={selector.yearOptions}
          value={selector.year === null ? null : String(selector.year)}
          onChange={selector.pickYear}
          placeholder={ar ? 'أي سنة' : 'Any year'}
          disabled={selector.bucketKey === null}
          loading={selector.variantsLoading}
          leftIcon="gears"
          ariaLabel={ar ? 'سنة المركبة' : 'Vehicle year'}
        />
      </div>

      <div className={styles.step}>
        <span className={styles.stepLabel}>
          <span className={styles.stepNumber}>04</span> {ar ? 'الفئة' : STEPS[3]}
          {selector.bucketKey !== null && !selector.variantsLoading && (
            <span className={styles.stepOptional}>{selector.variantCount} {ar ? 'متاحة' : 'available'}</span>
          )}
        </span>
        <Combobox
          options={selector.variantOptions}
          value={null}
          onChange={selector.pickVariant}
          placeholder={selector.bucketKey === null ? (ar ? 'اختر الطراز أولاً' : 'Choose a model first') : (ar ? 'اختر المحرك / الفئة' : 'Select engine / variant')}
          disabled={selector.bucketKey === null}
          loading={selector.variantsLoading}
          leftIcon="gears"
          ariaLabel={ar ? 'فئة المركبة' : 'Vehicle variant'}
          clearable={false}
        />
      </div>
    </div>
  );
}
