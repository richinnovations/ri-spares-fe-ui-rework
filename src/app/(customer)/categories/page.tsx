'use client';

import { Suspense } from 'react';
import { GearLoader } from '@/components/ui';
import CategoriesIndexPage from '@/features/catalog/components/CategoriesIndexPage';
import classes from './page.module.scss';

export default function CategoriesRoute() {
  return (
    <Suspense
      fallback={
        <div className={classes.fallback}>
          <GearLoader size="lg" label="Loading categories" />
        </div>
      }
    >
      <CategoriesIndexPage />
    </Suspense>
  );
}
