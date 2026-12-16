'use client';

// All CategorySection logic lives here — the component only renders view-model
// data and calls back the handlers this hook provides.
//
// Market mode renders the TOP taxonomy layer (assembly groups from
// /catalog/category-groups) linking into /categories?group=<slug>. Garage mode
// keeps the personalized generic-article tiles (fit tags) from the garage endpoint.

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAppSelector } from '@/store/hooks';
import { selectGarageVehicles, selectGarageStatus } from '@/features/garage/store/garageSlice';
import { getSession } from '@/lib/api/auth';
import { useGarageCategories, useCategoryGroups } from '@/features/catalog';
import type { CategoryGroup, GarageCategory } from '@/features/catalog';
import { useCategoryGroupImages } from '@/features/shared/hooks/useVehicleImage';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import type { IconName } from '@/components/ui';

const LIMIT = 10;

// Legacy static-fallback data — icons/slugs positional against
// UI_TEXT.categoryBar.categories (rendered only when the server has no taxonomy at all).
const FALLBACK_ICONS: IconName[] = ['filter', 'ring', 'disc', 'gears', 'layers'];
const FALLBACK_SLUGS = ['filters', 'bearings', 'brakes', 'engine', 'clutch'];

// Dynamic tiles pick their icon off the group slug.
const GROUP_SLUG_ICONS: Record<string, IconName> = {
  filters: 'filter',
  bearings: 'ring',
  brakes: 'disc',
  'braking-system': 'disc',
  engine: 'gears',
  clutch: 'layers',
};

export type CategorySectionViewMode = 'garage' | 'market';

export interface CategoryTileVM {
  key: string;
  name: string;
  icon: IconName;
  imageUrl: string | null;
  /** Member-category count (group tiles only); null hides the line. */
  categoryCount: number | null;
  /** Vehicles this category fits (garage mode only); null hides the fit Tag. */
  fitCount: number | null;
  onClick: () => void;
}

export interface UseCategorySection {
  viewMode: CategorySectionViewMode;
  showToggle: boolean;
  setViewMode: (mode: CategorySectionViewMode) => void;
  isLoading: boolean;
  showFallback: boolean;
  tiles: CategoryTileVM[];
  /** Set when the user is viewing an empty garage-personalized list (no vehicles matched). */
  emptyGarageMessage: string | null;
  degradedNote: string | null;
  openAllCategories: () => void;
}

export function useCategorySection(): UseCategorySection {
  const router = useRouter();
  const vehicles = useAppSelector(selectGarageVehicles);
  const garageStatus = useAppSelector(selectGarageStatus);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [manualMode, setManualMode] = useState<CategorySectionViewMode | null>(null);

  // Mirrors useNavbar's session read (same pre-existing effect-based pattern,
  // deliberately deferred to the client to avoid an SSR/localStorage hydration
  // mismatch). This component never dispatches fetchGarage itself — the
  // navbar already loads the garage once per login.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time client read of localStorage session state, not a derived/cascading update.
    setIsLoggedIn(getSession('customer').loggedIn);
  }, []);

  const hasGarageContext =
    isLoggedIn && garageStatus === 'ready' && vehicles.some((v) => v.linkageTargetId != null);

  const groupsQuery = useCategoryGroups();
  const garageQuery = useGarageCategories(LIMIT, hasGarageContext);

  const groupsSettled = groupsQuery.isSuccess || groupsQuery.isError;
  const garageSettled = !hasGarageContext || garageQuery.isSuccess || garageQuery.isError;
  const groupsEmpty = groupsQuery.isError || (groupsQuery.data?.groups.length ?? 0) === 0;
  const garageEmpty =
    !hasGarageContext || garageQuery.isError || (garageQuery.data?.categories.length ?? 0) === 0;
  const showFallback = groupsSettled && garageSettled && groupsEmpty && garageEmpty;

  // Only the 5 legacy fallback images are ever needed, and only once the
  // fallback actually renders — no point firing them speculatively.
  const fallbackImages = useCategoryGroupImages(showFallback ? FALLBACK_SLUGS : []);

  // Default view: garage-first once the garage response actually arrives
  // personalized (scope === 'garage') AND has at least one category. A user
  // toggle wins over this default for the rest of the session.
  const garageArrivedNonEmpty =
    garageQuery.isSuccess &&
    garageQuery.data?.scope === 'garage' &&
    (garageQuery.data?.categories.length ?? 0) > 0;
  const defaultMode: CategorySectionViewMode =
    hasGarageContext && garageArrivedNonEmpty ? 'garage' : 'market';
  const viewMode = manualMode ?? defaultMode;

  const isLoading = viewMode === 'garage' ? garageQuery.isLoading : groupsQuery.isLoading;

  const openLegacyCategory = (name: string) => () =>
    router.push(`/search?q=${encodeURIComponent(name)}&mode=vin_parts`);

  const openGroup = (group: CategoryGroup) => () =>
    router.push(`/categories?group=${encodeURIComponent(group.slug ?? 'other')}`);

  const openCategory = (category: GarageCategory) => () =>
    router.push(
      `/categories/${category.genericArticleId}?name=${encodeURIComponent(category.name)}`,
    );

  const openAllCategories = () => router.push('/categories');

  let tiles: CategoryTileVM[] = [];
  let emptyGarageMessage: string | null = null;
  if (!isLoading) {
    if (showFallback) {
      tiles = UI_TEXT.categoryBar.categories.map((category, index) => ({
        key: category.name,
        name: category.name,
        icon: FALLBACK_ICONS[index] ?? 'gears',
        imageUrl: fallbackImages.data?.[FALLBACK_SLUGS[index] ?? '']?.image_url ?? `/categories/${FALLBACK_SLUGS[index]}.png`,
        categoryCount: null,
        fitCount: null,
        onClick: openLegacyCategory(category.name),
      }));
    } else if (viewMode === 'market') {
      tiles = (groupsQuery.data?.groups ?? []).map((group) => ({
        key: group.assemblyGroupNodeId === null ? 'group-other' : `group-${group.assemblyGroupNodeId}`,
        name: group.name,
        icon: GROUP_SLUG_ICONS[group.slug ?? ''] ?? 'gears',
        imageUrl: group.imageUrl,
        categoryCount: group.categoryCount,
        fitCount: null,
        onClick: openGroup(group),
      }));
    } else {
      const source: GarageCategory[] = garageQuery.data?.categories ?? [];
      if (source.length === 0) {
        // A manual toggle into the garage view whose vehicles match zero
        // in-stock categories — a legitimate, non-degraded server response.
        emptyGarageMessage = UI_TEXT.categoryBar.emptyGarage;
      } else {
        tiles = source.map((category) => ({
          key: String(category.genericArticleId),
          name: category.name,
          icon: GROUP_SLUG_ICONS[category.groupSlug ?? ''] ?? 'gears',
          imageUrl: category.imageUrl,
          categoryCount: null,
          fitCount: category.vehicleIds?.length ? category.vehicleIds.length : null,
          onClick: openCategory(category),
        }));
      }
    }
  }

  const degradedNote =
    hasGarageContext && garageQuery.data?.degraded ? UI_TEXT.categoryBar.degradedNote : null;

  return {
    viewMode,
    showToggle: hasGarageContext,
    setViewMode: setManualMode,
    isLoading,
    showFallback,
    tiles,
    emptyGarageMessage,
    degradedNote,
    openAllCategories,
  };
}
