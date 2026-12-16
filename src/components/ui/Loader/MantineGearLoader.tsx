'use client';

// Adapter that lets the gear-mesh loader stand in for Mantine's <Loader />.
// Registered app-wide in providers/theme/themes.ts (type: 'gears'), which also
// covers every `<Button loading>` spinner. Sizing/tinting follows Mantine's
// contract: the --loader-size / --loader-color CSS variables.

import { forwardRef } from 'react';
import type { MantineLoaderComponent } from '@mantine/core';
import { GearMesh } from './GearGlyph';
import classes from './Loader.module.scss';

export const MantineGearLoader: MantineLoaderComponent = forwardRef(
  ({ className, ...others }, ref) => (
    <svg
      {...others}
      ref={ref}
      viewBox="0 0 48 44"
      className={`${classes.mantineGear} ${className ?? ''}`.trim()}
      aria-hidden="true"
      focusable="false"
    >
      <GearMesh />
    </svg>
  ),
);

MantineGearLoader.displayName = 'MantineGearLoader';
