'use client';

import { type ChangeEvent } from 'react';
import { Icon, type IconName } from '../Icon';
import classes from './Select.module.scss';

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps {
  options: SelectOption[];
  value: string;
  onChange: (value: string) => void;
  /** Shown as a disabled first option when no value is selected. */
  placeholder?: string;
  size?: 'sm' | 'md';
  leftIcon?: IconName;
  /** Stretch to fill the available width (e.g. Model/Engine selects). */
  block?: boolean;
  disabled?: boolean;
  ariaLabel?: string;
  className?: string;
}

/**
 * Design-system select. A token-styled wrapper over a native `<select>` so it keeps
 * native keyboard a11y and the mobile picker, with a custom chevron and tokenised chrome.
 */
export function Select({
  options,
  value,
  onChange,
  placeholder,
  size = 'md',
  leftIcon,
  block = false,
  disabled = false,
  ariaLabel,
  className,
}: SelectProps) {
  const handleChange = (event: ChangeEvent<HTMLSelectElement>) => onChange(event.target.value);

  const rootClass = [
    classes.root,
    size === 'sm' ? classes.sm : classes.md,
    block ? classes.block : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={rootClass} data-disabled={disabled || undefined}>
      {leftIcon && <Icon name={leftIcon} size="sm" className={classes.leftIcon} />}
      <select
        className={classes.select}
        value={value}
        onChange={handleChange}
        disabled={disabled}
        aria-label={ariaLabel}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <Icon name="chevronDown" size="sm" className={classes.chevron} />
    </div>
  );
}
