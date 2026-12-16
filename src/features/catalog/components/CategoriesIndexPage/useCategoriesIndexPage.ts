'use client';

// All CategoriesIndexPage logic — renders the real two-level taxonomy from
// /catalog/category-groups (one section per assembly group, GA tile grid inside)
// and honours a ?group=<slug> deep link by scrolling to that section.

import { useEffect, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCategoryGroups } from '@/features/catalog';
import type { IconName } from '@/components/ui';

// Known assembly-group slug → icon pairs (shared vocabulary with useCategorySection).
const GROUP_SLUG_ICONS: Record<string, IconName> = {
  filters: 'filter',
  bearings: 'ring',
  brakes: 'disc',
  'braking-system': 'disc',
  engine: 'gears',
  clutch: 'layers',
};

export interface CategoryTileVm {
  key: string;
  name: string;
  icon: IconName;
  imageUrl: string | null;
  onClick: () => void;
}

export interface CategoryGroupVm {
  /** Slug when the group has one; 'other' for the null-node bucket. Used as the anchor id. */
  key: string;
  groupName: string;
  imageUrl: string | null;
  icon: IconName;
  categoryCount: number;
  tiles: CategoryTileVm[];
}

export function useCategoriesIndexPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const groupParam = searchParams.get('group');
  const query = useCategoryGroups();

  const groups: CategoryGroupVm[] = useMemo(
    () =>
      (query.data?.groups ?? []).map((group) => {
        const key = group.slug ?? 'other';
        return {
          key,
          groupName: group.name,
          imageUrl: group.imageUrl,
          icon: GROUP_SLUG_ICONS[key] ?? 'gears',
          categoryCount: group.categoryCount,
          tiles: group.categories.map((category) => ({
            key: String(category.genericArticleId),
            name: category.name,
            icon: GROUP_SLUG_ICONS[key] ?? 'gears',
            imageUrl: category.imageUrl,
            onClick: () =>
              router.push(
                `/categories/${category.genericArticleId}?name=${encodeURIComponent(category.name)}`,
              ),
          })),
        };
      }),
    [query.data, router],
  );

  // Deep link: scroll the requested group's section into view once data is on screen.
  useEffect(() => {
    if (!groupParam || !query.isSuccess) return;
    document
      .getElementById(`group-${groupParam}`)
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [groupParam, query.isSuccess]);

  return {
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
    groups,
    activeGroupKey: groupParam,
    isEmpty: query.isSuccess && groups.length === 0,
  };
}

export type UseCategoriesIndexPage = ReturnType<typeof useCategoriesIndexPage>;
