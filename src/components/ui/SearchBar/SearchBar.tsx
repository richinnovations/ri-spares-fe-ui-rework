'use client';

import { type ReactNode, type Ref } from 'react';
import { Icon } from '../Icon';
import classes from './SearchBar.module.scss';

export interface SearchBarProps {
  /** Controlled input value. */
  value: string;
  onValueChange: (value: string) => void;
  /** Fired on Enter / form submit with the trimmed value. */
  onSubmit?: (value: string) => void;
  placeholder?: string;
  /** md = default; lg = hero. */
  size?: 'md' | 'lg';
  /** Drop shadow + borderless look (hero pill). */
  elevated?: boolean;
  /** Leading slot — defaults to a search icon; inject a mic button, etc. */
  leading?: ReactNode;
  /** Inline elements rendered after the input (e.g. [VIN] [PART #] quick tags). */
  inlineEnd?: ReactNode;
  /** Trailing actions (camera / submit buttons, etc.). */
  trailing?: ReactNode;
  /** Panel rendered below the bar when `open` is true. */
  dropdown?: ReactNode;
  open?: boolean;
  /** Error state: red shell border + aria-invalid on the input. */
  invalid?: boolean;
  onFocus?: () => void;
  /** Ref to the outer wrapper — use it for click-outside handling. */
  containerRef?: Ref<HTMLDivElement>;
  inputRef?: Ref<HTMLInputElement>;
  ariaLabel?: string;
  className?: string;
}

/**
 * Slot-based, fully controlled search bar shell. Holds no domain logic — consumers
 * inject the leading icon/button, inline tags, trailing actions, and dropdown content,
 * so the same themed shell is reused across the app with different behaviour.
 */
export function SearchBar({
  value,
  onValueChange,
  onSubmit,
  placeholder = 'Search parts, brands, part numbers…',
  size = 'md',
  elevated = false,
  leading,
  inlineEnd,
  trailing,
  dropdown,
  open = false,
  invalid = false,
  onFocus,
  containerRef,
  inputRef,
  ariaLabel = 'Search',
  className,
}: SearchBarProps) {
  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit?.(value.trim());
  };

  const rootClass = [
    classes.root,
    size === 'lg' ? classes.lg : classes.md,
    elevated ? classes.elevated : '',
    invalid ? classes.invalid : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classes.wrapper} ref={containerRef}>
      <form role="search" onSubmit={handleSubmit} className={rootClass}>
        <span className={classes.leading}>
          {leading ?? <Icon name="search" className={classes.leadingIcon} />}
        </span>
        <input
          ref={inputRef}
          type="text"
          className={classes.input}
          value={value}
          placeholder={placeholder}
          onChange={(event) => onValueChange(event.target.value)}
          onFocus={onFocus}
          aria-label={ariaLabel}
          aria-invalid={invalid || undefined}
          autoComplete="off"
        />
        {inlineEnd && <span className={classes.inlineEnd}>{inlineEnd}</span>}
        {trailing && <span className={classes.trailing}>{trailing}</span>}
      </form>
      {open && dropdown && <div className={classes.dropdown}>{dropdown}</div>}
    </div>
  );
}
