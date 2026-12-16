'use client';

import { type ReactNode } from 'react';
import { Surface, Dropdown, Button, type DropdownOption } from '@/components/ui';
import classes from './SearchDropdown.module.scss';

export interface SearchDropdownProps {
  /** Left pane: the suggestions list or the fitment make-groups. */
  children: ReactNode;
  /** Current search type + the right-end selector options. */
  mode: string;
  modeOptions: DropdownOption[];
  onModeChange: (mode: string) => void;
  onAction: () => void;
  actionLabel?: string;
}

/**
 * Layout for the open search panel: the contextual content on the left and a fixed
 * right-end aside holding the reusable search-type Dropdown + the primary action. Keeping
 * the aside consistent across states means the type selector is always in the same place.
 */
export function SearchDropdown({
  children,
  mode,
  modeOptions,
  onModeChange,
  onAction,
  actionLabel = 'Find Parts',
}: SearchDropdownProps) {
  return (
    <div className={classes.root}>
      <div className={classes.main}>{children}</div>
      <Surface withBorder shadow padding="md" radius="lg" className={classes.aside}>
        <div className={classes.typeSelect}>
          <Dropdown
            block
            align="end"
            options={modeOptions}
            value={mode}
            onChange={onModeChange}
            ariaLabel="Search type"
          />
        </div>
        <Button variant="primary" className={classes.action} onClick={onAction}>
          {actionLabel}
        </Button>
      </Surface>
    </div>
  );
}
