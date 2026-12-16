'use client';

import { Icon, type IconName } from '../Icon';
import { useDropdown } from './useDropdown';
import classes from './Dropdown.module.scss';

export interface DropdownOption {
  value: string;
  label: string;
  leftIcon?: IconName;
  description?: string;
}

export interface DropdownProps {
  options: DropdownOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  size?: 'sm' | 'md';
  /** Which edge the menu aligns to. Use 'end' for a right-anchored menu. */
  align?: 'start' | 'end';
  /** Stretch the trigger to fill its container. */
  block?: boolean;
  /** Force a fixed trigger icon (otherwise the selected option's icon is used). */
  triggerIcon?: IconName;
  ariaLabel?: string;
  className?: string;
}

/**
 * Reusable popover dropdown — a styled trigger that opens a menu of options. Unlike the
 * native-backed `Select`, this gives full control over the menu's look (icons, descriptions,
 * active state, animation), so it reads as an intentional control rather than an OS widget.
 */
export function Dropdown({
  options,
  value,
  onChange,
  placeholder = 'Select',
  size = 'md',
  align = 'start',
  block = false,
  triggerIcon,
  ariaLabel,
  className,
}: DropdownProps) {
  const { open, toggle, close, rootRef } = useDropdown();
  const selected = options.find((option) => option.value === value);
  const leadIcon = triggerIcon ?? selected?.leftIcon;

  const handleSelect = (next: string) => {
    onChange(next);
    close();
  };

  const rootClass = [classes.root, block ? classes.block : '', className ?? ''].filter(Boolean).join(' ');

  return (
    <div className={rootClass} ref={rootRef}>
      <button
        type="button"
        className={`${classes.trigger} ${size === 'sm' ? classes.sm : classes.md}`}
        onClick={toggle}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
      >
        {leadIcon && <Icon name={leadIcon} size="sm" className={classes.triggerIcon} />}
        <span className={classes.triggerLabel}>{selected ? selected.label : placeholder}</span>
        <Icon
          name="chevronDown"
          size="sm"
          className={`${classes.chevron} ${open ? classes.chevronOpen : ''}`.trim()}
        />
      </button>

      {open && (
        <ul className={`${classes.menu} ${align === 'end' ? classes.alignEnd : classes.alignStart}`} role="listbox">
          {options.map((option) => {
            const isActive = option.value === value;
            return (
              <li key={option.value} role="option" aria-selected={isActive}>
                <button
                  type="button"
                  className={`${classes.option} ${isActive ? classes.optionActive : ''}`.trim()}
                  onClick={() => handleSelect(option.value)}
                >
                  {option.leftIcon && <Icon name={option.leftIcon} size="sm" className={classes.optionIcon} />}
                  <span className={classes.optionText}>
                    <span className={classes.optionLabel}>{option.label}</span>
                    {option.description && <span className={classes.optionDesc}>{option.description}</span>}
                  </span>
                  {isActive && <Icon name="check" size="sm" className={classes.optionCheck} />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
