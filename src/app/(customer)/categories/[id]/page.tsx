'use client';

import { Suspense } from 'react';
import { GearLoader } from '@/components/ui';
import CategoryPartsPage from '@/features/catalog/components/CategoryPartsPage';
import classes from '../page.module.scss';

export default function CategoryPartsRoute() {
  return (
    <Suspense
      fallback={
        <div className={classes.fallback}>
          <GearLoader size="lg" label="Loading category" />
        </div>
      }
    >
      <CategoryPartsPage />
    </Suspense>
  );
}
