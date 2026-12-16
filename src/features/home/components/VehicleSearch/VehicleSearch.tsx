'use client';

// Home "Search by Vehicle" section — cascading Make → Model → Year → Variant selector
// backed by the apresolver catalog, expanding inline into the resolved-vehicle card +
// category drilldown. All state lives in useVehicleSearch.

import { Container } from '@mantine/core';
import { Chip, Skeleton } from '@/components/ui';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import {
  ResolvedVehicleCard,
  VehicleCascade,
  VehicleCategoryDrilldown,
} from '@/features/vehicle-selector';
import { useVehicleSearch } from './useVehicleSearch';
import styles from './VehicleSearch.module.scss';
import { useStoreLocale } from '@/providers/theme/ModuleThemeProvider';

export default function VehicleSearch() {
  const vm = useVehicleSearch();
  const { locale } = useStoreLocale();
  const ar = locale === 'ar';

  return (
    <section className={styles.section}>
      <Container size="xl">
        <h2 className={styles.title}>
          {ar ? 'البحث حسب ' : UI_TEXT.vehicleSearch.titleStart}
          <span className={styles.titleHighlight}>{ar ? 'المركبة' : UI_TEXT.vehicleSearch.titleHighlight}</span>
        </h2>
        <p className={styles.subtitle}>
          {ar ? 'اختر مركبتك لتصفح القطع المناسبة لها.' : 'Pick your exact vehicle and browse every part that fits it.'}
        </p>

        {vm.quickPicks.length > 0 && vm.selected === null && !vm.rehydrating && (
          <div className={styles.quickPicks}>
            <span className={styles.quickPicksLabel}>From your garage:</span>
            {vm.quickPicks.map((pick) => (
              <Chip
                key={pick.id}
                label={pick.label}
                leftIcon="car"
                active={vm.isQuickPickActive(pick)}
                onClick={() => vm.resolveVehicle(pick.vehicle)}
              />
            ))}
          </div>
        )}

        {vm.rehydrating ? (
          <Skeleton className={styles.rehydrateSkeleton} />
        ) : vm.selected === null ? (
          <VehicleCascade onResolved={vm.resolveVehicle} initialMakeId={vm.changeMakeId} />
        ) : (
          <div className={styles.resolved}>
            <ResolvedVehicleCard vehicle={vm.selected} onChange={vm.changeVehicle} />
            <h3 className={styles.browseTitle}>Browse parts for this vehicle</h3>
            <VehicleCategoryDrilldown vehicle={vm.selected} />
          </div>
        )}
      </Container>
    </section>
  );
}
