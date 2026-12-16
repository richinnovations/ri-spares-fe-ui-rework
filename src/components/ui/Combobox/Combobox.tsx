'use client';

import { Icon, type IconName } from '../Icon';
import { Thumb } from '../Thumb';
import { useCombobox } from './useCombobox';
import classes from './Combobox.module.scss';

export interface ComboboxOption {
  value: string;
  label: string;
  /** Secondary line under the label (specs, year range, …). Also matched by the filter. */
  description?: string;
  leftIcon?: IconName;
  /** Image shown as a small thumb before the label (falls back to leftIcon). */
  thumbSrc?: string | null;
}

export interface ComboboxProps {
  options: ComboboxOption[];
  value: string | null;
  onChange: (value: string | null) => void;
  placeholder?: string;
  disabled?: boolean;
  /** Options are still being fetched — shows a spinner in the field. */
  loading?: boolean;
  clearable?: boolean;
  emptyText?: string;
  /** Fixed icon at the start of the field. */
  leftIcon?: IconName;
  ariaLabel: string;
  className?: string;
}

/**
 * Searchable single-select listbox (ARIA 1.2 combobox pattern). Typing filters the options;
 * arrow keys + Enter select. Visual language follows `Dropdown`, with rich option rows
 * (thumb/icon + label + description).
 */
export function Combobox({
  options,
  value,
  onChange,
  placeholder = 'Search…',
  disabled = false,
  loading = false,
  clearable = true,
  emptyText = 'No matches',
  leftIcon,
  ariaLabel,
  className,
}: ComboboxProps) {
  const {
    open,
    inputValue,
    filtered,
    activeIndex,
    activeOptionId,
    listId,
    rootRef,
    inputRef,
    openList,
    commit,
    onInputChange,
    onInputKeyDown,
    onClear,
    optionId,
  } = useCombobox({ options, value, onChange, disabled });
  const rootClass = [classes.root, disabled ? classes.disabled : '', className ?? ''].filter(Boolean).join(' ');
  const showClear = clearable && value !== null && !disabled;

  return (
    <div className={rootClass} ref={rootRef}>
      <div className={`${classes.field} ${open ? classes.fieldOpen : ''}`.trim()}>
        {leftIcon && <Icon name={leftIcon} size="sm" className={classes.fieldIcon} />}
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          className={classes.input}
          value={inputValue}
          placeholder={placeholder}
          disabled={disabled}
          onChange={(event) => onInputChange(event.target.value)}
          onKeyDown={onInputKeyDown}
          onFocus={openList}
          aria-label={ariaLabel}
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={activeOptionId}
          autoComplete="off"
        />
        {loading && <Icon name="sync" size="sm" spin className={classes.fieldIcon} />}
        {showClear && (
          <button type="button" className={classes.clear} onClick={onClear} aria-label="Clear selection">
            <Icon name="close" size="sm" />
          </button>
        )}
        <Icon
          name="chevronDown"
          size="sm"
          className={`${classes.chevron} ${open ? classes.chevronOpen : ''}`.trim()}
        />
      </div>

      {open && (
        <ul className={classes.menu} role="listbox" id={listId} aria-label={ariaLabel}>
          {filtered.length === 0 && <li className={classes.empty}>{emptyText}</li>}
          {filtered.map((option, index) => {
            const isSelected = option.value === value;
            const isActive = index === activeIndex;
            return (
              <li key={option.value} id={optionId(option)} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  tabIndex={-1}
                  className={[
                    classes.option,
                    isSelected ? classes.optionSelected : '',
                    isActive ? classes.optionActive : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  onClick={() => commit(option)}
                  onMouseDown={(event) => event.preventDefault()}
                >
                  {option.thumbSrc !== undefined ? (
                    <Thumb src={option.thumbSrc} alt="" size={28} fallbackIcon={option.leftIcon ?? 'car'} />
                  ) : (
                    option.leftIcon && <Icon name={option.leftIcon} size="sm" className={classes.optionIcon} />
                  )}
                  <span className={classes.optionText}>
                    <span className={classes.optionLabel}>{option.label}</span>
                    {option.description && <span className={classes.optionDesc}>{option.description}</span>}
                  </span>
                  {isSelected && <Icon name="check" size="sm" className={classes.optionCheck} />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
