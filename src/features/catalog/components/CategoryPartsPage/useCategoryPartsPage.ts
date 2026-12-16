'use client';

// All CategoryPartsPage logic lives here — the component only renders the
// view-model this hook returns. Garage vehicles with a resolved linkage
// target become the client-side fitment filter; parts themselves come from
// one useCategoryParts query (server does the fitment matching), while the
// vehicle-filter chip selection re-slices the already-fetched parts locally
// (no refetch on chip change).

import { useEffect, useMemo, useState } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectGarageVehicles, selectGarageStatus } from '@/features/garage/store/garageSlice';
import { garageVehicleLabel } from '@/features/garage/utils/garageVehicleContext';
import { getSession } from '@/lib/api/auth';
import { addToCartSmart } from '@/store/modules/cart/thunks';
import { writeProductHandoff } from '@/features/product/utils/product.utils';
import { useCategoryParts, toListingCard } from '@/features/catalog';
import type { CategoryPartsLinkageTarget } from '@/features/catalog';
import type { ListingCard } from '@/features/search/types/listing.types';
import { parseVehicleContextParam } from '@/features/search/utils/vehicleContext';

export type CategorySort = 'best' | 'price_asc' | 'price_desc';

/** 'all' = no fitment filter; 'fitting' = fits any garage vehicle; else a garage vehicle id. */
export type VehicleFilterValue = 'all' | 'fitting' | string;

export interface CategoryVehicleOption {
  id: string;
  label: string;
  shortLabel: string;
  linkageTargetId: number;
}

export interface CategoryPartCardVm {
  card: ListingCard;
  /** Short (maker + series) labels of the garage vehicles this part fits. */
  fits: string[];
}

const MAX_GARAGE_VEHICLES = 5;

/** Synthetic option id for a vehicle arriving via the `vc` URL param (vehicle-selector handoff). */
const AD_HOC_VEHICLE_ID = 'vc';

const shortVehicleLabel = (makerName: string, modelSeriesName: string): string =>
  [makerName, modelSeriesName].filter(Boolean).join(' ');

const toNumeric = (v: number | string | null | undefined): number | null => {
  if (v == null) return null;
  const n = typeof v === 'number' ? v : Number(v);
  return Number.isFinite(n) ? n : null;
};

export function useCategoryPartsPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const dispatch = useAppDispatch();

  const idParam = Array.isArray(params.id) ? params.id[0] : params.id;
  const gaId = idParam && !Number.isNaN(Number(idParam)) ? Number(idParam) : undefined;
  const nameParam = searchParams.get('name') ?? '';

  // Ad-hoc vehicle from the vehicle-selector handoff (`vc` param) — works signed-out
  // and with an empty garage, and pre-selects the fitment filter on arrival.
  const vcParam = searchParams.get('vc');
  const adHocVehicle: CategoryVehicleOption | null = useMemo(() => {
    const vc = parseVehicleContextParam(vcParam);
    const linkageTargetId = toNumeric(vc?.linkage_target_id);
    if (!vc || linkageTargetId === null) return null;
    const label =
      [vc.maker_name, vc.model_series_name, vc.variant_display].filter(Boolean).join(' ') ||
      `Vehicle ${linkageTargetId}`;
    return {
      id: AD_HOC_VEHICLE_ID,
      label,
      shortLabel: shortVehicleLabel(vc.maker_name ?? '', vc.model_series_name ?? '') || label,
      linkageTargetId,
    };
  }, [vcParam]);

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time client read of localStorage session state, not a derived/cascading update.
    setIsLoggedIn(getSession('customer').loggedIn);
  }, []);

  const vehicles = useAppSelector(selectGarageVehicles);
  const garageStatus = useAppSelector(selectGarageStatus);

  const [includeOutOfStock, setIncludeOutOfStock] = useState(false);
  const [sort, setSort] = useState<CategorySort>('best');
  // Arriving with a handed-off vehicle pre-selects its fitment view.
  const [vehicleFilter, setVehicleFilter] = useState<VehicleFilterValue>(() =>
    adHocVehicle ? AD_HOC_VEHICLE_ID : 'all',
  );

  // Newest-first, capped at 5 — same vehicles the fitment filter bar offers.
  const filterableVehicles = useMemo(() => {
    return vehicles
      .filter((v) => v.linkageTargetId != null)
      .slice()
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, MAX_GARAGE_VEHICLES);
  }, [vehicles]);

  const ltargets: CategoryPartsLinkageTarget[] = useMemo(() => {
    const garageTargets: CategoryPartsLinkageTarget[] = filterableVehicles.map((v) => ({
      id: v.linkageTargetId as number,
      type: v.linkageTargetType ?? undefined,
    }));
    if (!adHocVehicle) return garageTargets;
    // Ad-hoc vehicle first; dedupe against garage; respect the server's 5-target cap.
    return [
      { id: adHocVehicle.linkageTargetId, type: 'P' },
      ...garageTargets.filter((t) => t.id !== adHocVehicle.linkageTargetId),
    ].slice(0, MAX_GARAGE_VEHICLES);
  }, [filterableVehicles, adHocVehicle]);

  const query = useCategoryParts(gaId, ltargets, { includeOutOfStock, sort });

  const hasGarageContext = isLoggedIn && garageStatus === 'ready' && filterableVehicles.length > 0;
  const fitmentAvailable = query.data?.fitmentAvailable !== false;
  const showFilterBar = (hasGarageContext || adHocVehicle !== null) && fitmentAvailable;

  const vehicleOptions: CategoryVehicleOption[] = useMemo(() => {
    const garageOptions: CategoryVehicleOption[] = filterableVehicles.map((v) => ({
      id: v.id,
      label: garageVehicleLabel(v),
      shortLabel: shortVehicleLabel(v.makerName, v.modelSeriesName),
      linkageTargetId: v.linkageTargetId as number,
    }));
    if (!adHocVehicle) return garageOptions;
    return [
      adHocVehicle,
      ...garageOptions.filter((v) => v.linkageTargetId !== adHocVehicle.linkageTargetId),
    ];
  }, [filterableVehicles, adHocVehicle]);

  // linkage-target id -> short vehicle label, for the per-card fit tags.
  const shortLabelByLinkageId = useMemo(
    () => new Map(vehicleOptions.map((v) => [v.linkageTargetId, v.shortLabel])),
    [vehicleOptions],
  );

  const showFittingChip = vehicleOptions.length > 1;

  const allParts = useMemo(() => query.data?.parts ?? [], [query.data]);

  const selectedVehicleOption = useMemo(
    () => vehicleOptions.find((v) => v.id === vehicleFilter) ?? null,
    [vehicleOptions, vehicleFilter],
  );

  // True when fitment ran but matched nothing at part level (every part came back
  // with an empty fits list) — internal part numbers can't match TecDoc refs, so a
  // vehicle chip would filter out the whole category. The drilldown that hands off
  // here only promises category-level "estimated fit", so in that case the chips
  // fall back to showing everything instead of stranding the user on an empty page.
  const perPartFitmentAbsent = useMemo(
    () =>
      allParts.length > 0 &&
      allParts.every((p) => (p.fitsLinkageTargetIds?.length ?? 0) === 0),
    [allParts],
  );

  const isEstimatedFit = vehicleFilter !== 'all' && perPartFitmentAbsent;

  const filteredParts = useMemo(() => {
    if (vehicleFilter === 'all') return allParts;
    if (perPartFitmentAbsent) return allParts;
    if (vehicleFilter === 'fitting') {
      return allParts.filter((p) => (p.fitsLinkageTargetIds?.length ?? 0) > 0);
    }
    if (!selectedVehicleOption) return allParts;
    return allParts.filter((p) => p.fitsLinkageTargetIds?.includes(selectedVehicleOption.linkageTargetId));
  }, [allParts, vehicleFilter, selectedVehicleOption, perPartFitmentAbsent]);

  const cards: CategoryPartCardVm[] = useMemo(
    () =>
      filteredParts.map((part) => ({
        card: toListingCard(part),
        fits: (part.fitsLinkageTargetIds ?? [])
          .map((ltid) => shortLabelByLinkageId.get(ltid))
          .filter((label): label is string => !!label),
      })),
    [filteredParts, shortLabelByLinkageId],
  );

  const categoryName = query.data?.category.name || nameParam;
  const groupName = query.data?.category.groupName ?? null;
  const counts = query.data?.counts ?? null;

  const isEmptyCategory = query.isSuccess && allParts.length === 0;
  const isEmptyAfterFilter = query.isSuccess && allParts.length > 0 && filteredParts.length === 0;

  const clearFilters = () => setVehicleFilter('all');

  const openPart = (card: ListingCard) => {
    const id = writeProductHandoff(card.source);
    if (!id) return; // nothing routable — a part without any identifier
    router.push(`/product/${id}`);
  };

  const addToCart = (card: ListingCard) => dispatch(addToCartSmart(card));

  const goToCategories = () => router.push('/categories');

  return {
    gaId,
    categoryName,
    groupName,
    counts,

    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,

    includeOutOfStock,
    setIncludeOutOfStock,
    sort,
    setSort,

    showFilterBar,
    vehicleOptions,
    showFittingChip,
    vehicleFilter,
    setVehicleFilter,
    isEstimatedFit,

    cards,
    isEmptyCategory,
    isEmptyAfterFilter,
    clearFilters,

    openPart,
    addToCart,
    goToCategories,
  };
}

export type CategoryPartsPageVm = ReturnType<typeof useCategoryPartsPage>;
