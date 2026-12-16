'use client';

import classes from './Tabs.module.scss';

export interface TabItem {
  value: string;
  label: string;
  /** Optional count badge rendered after the label (e.g. "All (3)"). */
  count?: number;
}

export interface TabsProps {
  items: TabItem[];
  /** Currently selected tab value (controlled). */
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

/** Controlled, underline-style tab strip. */
export function Tabs({ items, value, onChange, className }: TabsProps) {
  return (
    <div role="tablist" className={`${classes.root} ${className ?? ''}`.trim()}>
      {items.map((item) => {
        const isActive = item.value === value;
        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(item.value)}
            className={`${classes.tab} ${isActive ? classes.active : ''}`.trim()}
          >
            {item.label}
            {item.count != null && <span className={classes.count}>{item.count}</span>}
          </button>
        );
      })}
    </div>
  );
}
