// src/features/vehicle-selector/utils/groupVehicleCategories.ts
//
// Merges apresolver's per-vehicle category list (flat, GA-level, group-annotated)
// with partlogiq-server's category-groups payload (group images + availability) into
// the two-level drilldown view model. Pure — fully unit-tested.

import type {
  CategoryGroup,
  CategoryGroupAvailability,
} from '@/features/catalog/types/catalog.types';
import type { VehicleCategoryEntry } from '../types/vehicleSelector.types';

const ZERO_AVAILABILITY: CategoryGroupAvailability = {
  inStockParts: 0,
  totalParts: 0,
  supplierCount: 0,
};

export interface VehicleCategoryVm {
  genericArticleId: number;
  name: string;
  articleCount: number;
  imageUrl: string | null;
  availability: CategoryGroupAvailability;
}

export interface VehicleCategoryGroupVm {
  key: string;
  assemblyGroupNodeId: number | null;
  name: string;
  slug: string | null;
  imageUrl: string | null;
  /** Rolled up over THIS vehicle's member categories (not the whole market group). */
  availability: CategoryGroupAvailability;
  categories: VehicleCategoryVm[];
}

const OTHER_GROUP_NAME = 'Other';

export function groupVehicleCategories(
  entries: VehicleCategoryEntry[],
  serverGroups: CategoryGroup[],
): VehicleCategoryGroupVm[] {
  // Index the server payload for image + availability lookups.
  const groupByNode = new Map(serverGroups.map((group) => [group.assemblyGroupNodeId, group]));
  const availabilityByGa = new Map(
    serverGroups.flatMap((group) =>
      group.categories.map((category) => [category.genericArticleId, category.availability] as const),
    ),
  );

  const buckets = new Map<number | null, VehicleCategoryGroupVm>();

  for (const entry of entries) {
    const nodeId = entry.assemblyGroupNodeId;
    let bucket = buckets.get(nodeId);
    if (!bucket) {
      const serverGroup = groupByNode.get(nodeId);
      bucket = {
        key: nodeId === null ? 'other' : String(nodeId),
        assemblyGroupNodeId: nodeId,
        name: entry.groupName ?? serverGroup?.name ?? OTHER_GROUP_NAME,
        slug: entry.groupSlug ?? serverGroup?.slug ?? null,
        imageUrl: serverGroup?.imageUrl ?? null,
        availability: { ...ZERO_AVAILABILITY },
        categories: [],
      };
      buckets.set(nodeId, bucket);
    }

    const availability = availabilityByGa.get(entry.genericArticleId) ?? ZERO_AVAILABILITY;
    bucket.categories.push({
      genericArticleId: entry.genericArticleId,
      name: entry.name,
      articleCount: entry.articleCount,
      imageUrl: entry.imageUrl,
      availability,
    });
    bucket.availability.inStockParts += availability.inStockParts;
    bucket.availability.totalParts += availability.totalParts;
    // Suppliers can overlap across categories — max is the honest lower bound for a rollup.
    bucket.availability.supplierCount = Math.max(
      bucket.availability.supplierCount,
      availability.supplierCount,
    );
  }

  const groups = [...buckets.values()];
  for (const group of groups) {
    group.categories.sort((a, b) => a.name.localeCompare(b.name));
  }
  groups.sort((a, b) => {
    if (a.assemblyGroupNodeId === null) return 1;
    if (b.assemblyGroupNodeId === null) return -1;
    return a.name.localeCompare(b.name);
  });
  return groups;
}
