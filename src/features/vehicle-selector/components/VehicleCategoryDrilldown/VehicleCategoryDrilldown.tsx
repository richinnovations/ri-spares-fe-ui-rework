'use client';

// Two-stage inline drilldown for a resolved vehicle: assembly-group grid → category grid
// → parts page handoff. Logic in useVehicleCategoryDrilldown.

import { Alert, Icon, Skeleton, Thumb } from '@/components/ui';
import { useVehicleCategoryDrilldown } from '../../hooks/useVehicleCategoryDrilldown';
import type { SelectedVehicle } from '../../types/vehicleSelector.types';
import type { VehicleCategoryGroupVm, VehicleCategoryVm } from '../../utils/groupVehicleCategories';
import styles from './VehicleCategoryDrilldown.module.scss';

export interface VehicleCategoryDrilldownProps {
  vehicle: SelectedVehicle;
}

const SKELETON_KEYS = ['s1', 's2', 's3', 's4', 's5', 's6', 's7', 's8'];

export function VehicleCategoryDrilldown({ vehicle }: VehicleCategoryDrilldownProps) {
  const drill = useVehicleCategoryDrilldown(vehicle);

  if (drill.isLoading) {
    return (
      <div className={styles.grid}>
        {SKELETON_KEYS.map((key) => (
          <Skeleton key={key} className={styles.skeletonTile} />
        ))}
      </div>
    );
  }

  return (
    <div className={styles.root}>
      {drill.vehicleUnavailable && (
        <Alert tone="warning">
          Showing the full catalogue — vehicle-specific filtering is temporarily unavailable.
        </Alert>
      )}
      {!drill.vehicleUnavailable && drill.isDerivedFit && (
        <Alert tone="info">
          Estimated fit — verified fitment is coming soon. Double-check compatibility on the part page.
        </Alert>
      )}

      {drill.selectedGroup === null ? (
        <div className={styles.grid}>
          {drill.groups.map((group) => (
            <GroupTile key={group.key} group={group} onOpen={() => drill.openGroup(group.key)} />
          ))}
        </div>
      ) : (
        <div className={styles.stage}>
          <button type="button" className={styles.back} onClick={drill.backToGroups}>
            <Icon name="chevronLeft" size="sm" />
            All categories
            <span className={styles.backCurrent}>/ {drill.selectedGroup.name}</span>
          </button>
          <div className={styles.grid}>
            {drill.selectedGroup.categories.map((category) => (
              <CategoryTile
                key={category.genericArticleId}
                category={category}
                onOpen={() => drill.openCategory(category.genericArticleId, category.name)}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function GroupTile({ group, onOpen }: { group: VehicleCategoryGroupVm; onOpen: () => void }) {
  const outOfStock = group.availability.inStockParts === 0;
  return (
    <button type="button" className={`${styles.tile} ${outOfStock ? styles.tileDim : ''}`.trim()} onClick={onOpen}>
      <Thumb src={group.imageUrl} alt="" size={56} fallbackIcon="gears" radius="lg" />
      <span className={styles.tileName}>{group.name}</span>
      <span className={styles.tileMeta}>
        {group.categories.length} {group.categories.length === 1 ? 'category' : 'categories'}
      </span>
    </button>
  );
}

function CategoryTile({ category, onOpen }: { category: VehicleCategoryVm; onOpen: () => void }) {
  const outOfStock = category.availability.inStockParts === 0;
  return (
    <button type="button" className={`${styles.tile} ${outOfStock ? styles.tileDim : ''}`.trim()} onClick={onOpen}>
      <Thumb src={category.imageUrl} alt="" size={56} fallbackIcon="box" radius="lg" />
      <span className={styles.tileName}>{category.name}</span>
      {category.articleCount > 0 && (
        <span className={styles.tileMeta}>
          {category.articleCount} {category.articleCount === 1 ? 'part type' : 'part types'}
        </span>
      )}
    </button>
  );
}
